import * as JsonSchema from 'effect/JsonSchema';
import * as Schema from 'effect/Schema';

export const toolSchema = <Definition extends Schema.Struct<Schema.Struct.Fields> & Schema.ConstraintDecoder<unknown>>(
    definition: Definition
) => ({
    '~standard': {
        ...Schema.toStandardSchemaV1(definition)['~standard'],
        jsonSchema: {
            input: () => {
                const { additionalProperties: _additionalProperties, ...schema } = Schema.toJsonSchemaDocument(definition).schema;

                return { $schema: JsonSchema.META_SCHEMA_URI_DRAFT_2020_12, ...schema };
            },
            output: () => ({
                $schema: JsonSchema.META_SCHEMA_URI_DRAFT_2020_12,
                ...Schema.toJsonSchemaDocument(Schema.toType(definition), { onExcessProperty: 'error' }).schema
            })
        }
    }
});
