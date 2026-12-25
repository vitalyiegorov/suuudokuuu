import * as JsonSchema from 'effect/JsonSchema';
import * as Schema from 'effect/Schema';

export const toolSchema = <Definition extends Schema.Struct<Schema.Struct.Fields> & Schema.ConstraintDecoder<unknown>>(
    definition: Definition
) => {
    const { '~standard': standard } = Schema.toStandardJSONSchemaV1(Schema.toStandardSchemaV1(definition));

    return {
        '~standard': {
            ...standard,
            jsonSchema: {
                input: (options: Parameters<typeof standard.jsonSchema.input>[0]) => {
                    const { additionalProperties: _additionalProperties, ...inputSchema } = standard.jsonSchema.input(options);

                    return inputSchema;
                },
                output: () => ({
                    $schema: JsonSchema.META_SCHEMA_URI_DRAFT_2020_12,
                    ...Schema.toJsonSchemaDocument(Schema.toType(definition), { onExcessProperty: 'error' }).schema
                })
            }
        }
    };
};
