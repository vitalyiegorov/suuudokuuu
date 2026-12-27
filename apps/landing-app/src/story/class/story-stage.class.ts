import {
    AdditiveBlending,
    BufferAttribute,
    BufferGeometry,
    DoubleSide,
    DynamicDrawUsage,
    GLSL3,
    InstancedBufferGeometry,
    InstancedInterleavedBuffer,
    InterleavedBufferAttribute,
    MathUtils,
    Matrix4,
    Mesh,
    Points,
    RawShaderMaterial,
    Scene,
    Vector2,
    Vector3,
    WebGLRenderer
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

import { BACKDROP_SHADER } from '../constant/backdrop-shader.constant.ts';
import { DUST_SHADER } from '../constant/dust-shader.constant.ts';
import { GLOW_SHADER } from '../constant/glow-shader.constant.ts';
import { LEVEL_COLORS } from '../constant/level-colors.constant.ts';
import { STORY_MOODS } from '../constant/story-moods.constant.ts';
import { TILE_COUNT } from '../constant/tile-count.constant.ts';
import { TILE_SHADER } from '../constant/tile-shader.constant.ts';
import { TILE_SLOT } from '../constant/tile-slot.constant.ts';
import { TILE_STRIDE } from '../constant/tile-stride.constant.ts';
import { TILES } from '../constant/tiles.constant.ts';
import { StorySceneEnum } from '../enum/story-scene.enum.ts';
import { createDigitTexture } from '../util/create-digit-texture.util.ts';
import { readAt } from '../util/read-at.util.ts';
import { readLevel } from '../util/read-level.util.ts';
import { readStoryPosition } from '../util/read-story-position.util.ts';

import { StoryCamera } from './story-camera.class.ts';
import { StoryTiles } from './story-tiles.class.ts';

import type { StoryColorInterface } from '../interface/story-color.interface.ts';
import type { StoryDataInterface } from '../interface/story-data.interface.ts';
import type { StoryInputInterface } from '../interface/story-input.interface.ts';
import type { StoryPositionInterface } from '../interface/story-position.interface.ts';
import type { StorySizeInterface } from '../interface/story-size.interface.ts';
import type { Vector2Like } from 'three';

const LEVEL_HALO = 0.07;
const TILE_SIZE = 0.95;
const TILE_BEVEL = 0.1;
const DUST = { SIZE: 0.075, COUNT: 260, SPREAD: 40 } as const;
const blendedColor = new Vector3();

const blendColor = (from: StoryColorInterface, to: StoryColorInterface, amount: number): Vector3 =>
    blendedColor.set(
        MathUtils.lerp(from.red, to.red, amount),
        MathUtils.lerp(from.green, to.green, amount),
        MathUtils.lerp(from.blue, to.blue, amount)
    );

export class StoryStage {
    private readonly renderer: WebGLRenderer;
    private readonly scene = new Scene();
    private readonly rig = new StoryCamera();
    private readonly tiles: StoryTiles;
    private readonly instances: InstancedInterleavedBuffer;
    private readonly viewProjection = new Matrix4();
    private readonly bleed = new Matrix4();
    private readonly shared = {
        uTop: { value: new Vector3() },
        uBottom: { value: new Vector3() },
        uHalo: { value: new Vector3() },
        uFog: { value: new Vector2() },
        uCenter: { value: new Vector2() },
        uAspect: { value: 1 },
        uTime: { value: 0 },
        uSize: { value: 1 }
    };

    constructor(data: StoryDataInterface, fontFamily: string) {
        this.renderer = new WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'default', stencil: false });
        this.tiles = new StoryTiles(data);
        this.instances = new InstancedInterleavedBuffer(this.tiles.frame, TILE_STRIDE, 1);
        this.instances.setUsage(DynamicDrawUsage);
        this.scene.matrixWorldAutoUpdate = false;
        this.addBackdrop();
        this.addTiles(fontFamily);
        this.addGlow();
        this.addDust();
    }

    get canvas(): HTMLCanvasElement {
        return this.renderer.domElement;
    }

    resize(size: StorySizeInterface): void {
        const { bleed, height, pixelRatio, width } = size;

        this.renderer.setDrawingBufferSize(width, height + bleed, pixelRatio);
        this.bleed.makeScale(1, height / (height + bleed), 1);
        this.shared.uAspect.value = width / height;
        this.shared.uSize.value = height * pixelRatio * DUST.SIZE;
        this.rig.resize(size);
    }

    compile(): Promise<this> {
        let isBroken = false;

        this.renderer.debug.onShaderError = () => {
            isBroken = true;
        };

        return this.renderer
            .compileAsync(this.scene, this.rig.camera)
            .then(() => {
                this.renderer.render(this.scene, this.rig.camera);

                if (isBroken || this.renderer.getContext().isContextLost()) {
                    throw new Error('Expected the graphics card to draw the story');
                }

                return this;
            })
            .catch((error: unknown) => {
                this.dispose();
                throw error;
            });
    }

    draw(input: StoryInputInterface): void {
        const position = readStoryPosition(input.windows);
        const { camera, center } = this.rig;

        this.rig.follow(position, input);
        this.viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        this.tiles.pose(position, input);
        this.tiles.warm(this.viewProjection, this.shared.uAspect.value, input);
        this.instances.needsUpdate = true;
        this.shared.uCenter.value.set(center.x, center.y);
        camera.projectionMatrix.premultiply(this.bleed);
        this.shared.uTime.value = input.time;
        this.setMood(position);
        this.renderer.render(this.scene, camera);
    }

    findCell(point: Vector2Like): number {
        return this.tiles.findCell(this.viewProjection, this.shared.uAspect.value, point);
    }

    dispose(): void {
        this.renderer.dispose();
        this.renderer.forceContextLoss();
        this.renderer.domElement.remove();
    }

    private setMood({ hold, next, scene, transit }: StoryPositionInterface): void {
        const from = STORY_MOODS[scene];
        const to = STORY_MOODS[next];
        const amount = MathUtils.smootherstep(transit, 0, 1);
        const { uBottom, uFog, uHalo, uTop } = this.shared;

        uTop.value.copy(blendColor(from.top, to.top, amount));
        uBottom.value.copy(blendColor(from.bottom, to.bottom, amount));
        uHalo.value.copy(blendColor(from.halo, to.halo, amount));
        this.addLevelHalo(
            scene === StorySceneEnum.LEVELS ? 1 - amount : Number(next === StorySceneEnum.LEVELS) * amount,
            scene === StorySceneEnum.LEVELS ? hold : 0
        );
        uFog.value.set(MathUtils.lerp(from.fog.near, to.fog.near, amount), MathUtils.lerp(from.fog.far, to.fog.far, amount));
        uFog.value.addScalar(Math.max(0, this.rig.distance - (uFog.value.x + uFog.value.y) / 2));
    }

    private addLevelHalo(amount: number, hold: number): void {
        const level = readLevel(hold);
        const index = Math.floor(level);
        const from = readAt(LEVEL_COLORS, index);
        const to = readAt(LEVEL_COLORS, Math.min(index + 1, LEVEL_COLORS.length - 1));

        this.shared.uHalo.value.addScaledVector(blendColor(from, to, level - index), amount * LEVEL_HALO);
    }

    private add(object: Mesh | Points, order: number): void {
        object.frustumCulled = false;
        object.renderOrder = order;
        this.scene.add(object);
    }

    private createMaterial(vertexShader: string, fragmentShader: string, isLight: boolean): RawShaderMaterial {
        return new RawShaderMaterial({
            glslVersion: GLSL3,
            uniforms: this.shared,
            vertexShader,
            fragmentShader,
            depthWrite: !isLight,
            ...(isLight && { blending: AdditiveBlending, transparent: true, side: DoubleSide })
        });
    }

    private addBackdrop(): void {
        const geometry = new BufferGeometry();
        geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
        const material = this.createMaterial(BACKDROP_SHADER.vertex, BACKDROP_SHADER.fragment, false);
        material.depthTest = false;
        material.depthWrite = false;
        this.add(new Mesh(geometry, material), 0);
    }

    private createInstanced(source: BufferGeometry): InstancedBufferGeometry {
        const geometry = new InstancedBufferGeometry();
        geometry.instanceCount = TILE_COUNT;
        geometry.setAttribute('position', source.getAttribute('position'));
        geometry.setAttribute('aPlace', new InterleavedBufferAttribute(this.instances, 4, TILE_SLOT.PLACE_X));
        geometry.setAttribute('aTurn', new InterleavedBufferAttribute(this.instances, 4, TILE_SLOT.TURN_X));
        geometry.setAttribute('aLight', new InterleavedBufferAttribute(this.instances, 4, TILE_SLOT.RED));
        geometry.setAttribute('aMark', new InterleavedBufferAttribute(this.instances, 3, TILE_SLOT.DIGIT));

        return geometry;
    }

    private addTiles(fontFamily: string): void {
        const box = new RoundedBoxGeometry(TILE_SIZE, TILE_SIZE, TILE_SIZE, 1, TILE_BEVEL);
        const geometry = this.createInstanced(box);
        const material = this.createMaterial(TILE_SHADER.vertex, TILE_SHADER.fragment, false);
        material.uniforms = { ...this.shared, uDigits: { value: createDigitTexture(fontFamily) } };
        this.add(new Mesh(geometry, material), 1);
    }

    private addGlow(): void {
        const quad = new BufferGeometry();
        quad.setAttribute(
            'position',
            new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)
        );
        this.add(new Mesh(this.createInstanced(quad), this.createMaterial(GLOW_SHADER.vertex, GLOW_SHADER.fragment, true)), 2);
    }

    private addDust(): void {
        const positions = TILES.slice(0, DUST.COUNT).flatMap(({ seeds }) => seeds.map(seed => (seed - 0.5) * DUST.SPREAD));
        const geometry = new BufferGeometry();
        geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
        this.add(new Points(geometry, this.createMaterial(DUST_SHADER.vertex, DUST_SHADER.fragment, true)), 4);
    }
}
