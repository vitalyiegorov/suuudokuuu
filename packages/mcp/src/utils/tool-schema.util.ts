import * as Schema from 'effect/Schema';

export const toolSchema = <Definition extends Schema.ConstraintDecoder<unknown>>(definition: Definition) => {
    const { '~standard': validator } = Schema.toStandardSchemaV1(definition);
    const {
        '~standard': { jsonSchema }
    } = Schema.toStandardJSONSchemaV1(definition);

    return {
        '~standard': {
            ...validator,
            jsonSchema: {
                input: (options: Parameters<typeof jsonSchema.input>[0]) => {
                    const { additionalProperties: _additionalProperties, ...inputSchema } = jsonSchema.input(options);

                    return inputSchema;
                },
                output: (options: Parameters<typeof jsonSchema.output>[0]) => ({
                    ...jsonSchema.output(options),
                    ...Schema.toJsonSchemaDocument(Schema.toType(definition), { onExcessProperty: 'error' }).schema
                })
            }
        }
    };
};
