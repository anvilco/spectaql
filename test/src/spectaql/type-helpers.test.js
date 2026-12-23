import { buildSchema, introspectionFromSchema } from 'graphql'
import { introspectionTypeToString } from 'dist/spectaql/type-helpers'
import generateQuery from 'dist/spectaql/generate-graphql-example-data'

const TYPES = [
  'Float',
  'Float!',
  '[Float]',
  '[Float!]!',
  '[[Float]]',
  '[[ID!]!]',
  '[[ID!]]!',
  '[[[Int]]]',
]

describe('type-helpers', function () {
  def('introspectionResponse', () =>
    introspectionFromSchema(
      buildSchema(`
        type Thing { matrix: [[Boolean!]!] }
        type Query {
          things(ids: [[ID!]!]): [[Thing]]
          ${TYPES.map((type, idx) => `field${idx}: ${type}`).join('\n')}
        }
      `)
    )
  )

  def('getField', () => (fieldName) => {
    const { types } = $.introspectionResponse.__schema
    const { fields } = types.find(({ name }) => name === 'Query')
    return fields.find(({ name }) => name === fieldName)
  })

  describe('introspectionTypeToString', function () {
    TYPES.forEach((type, idx) => {
      it(`preserves every wrapper of ${type}`, function () {
        const field = $.getField(`field${idx}`)
        expect(introspectionTypeToString(field.type)).to.eql(type)
      })
    })

    it('supports a joiner', function () {
      const { type } = $.getField(`field${TYPES.indexOf('[[ID!]!]')}`)
      expect(introspectionTypeToString(type, { joiner: ' ' })).to.eql(
        '[ [ ID ! ] ! ]'
      )
    })
  })

  it('keeps nested lists in generated queries and responses', function () {
    const { query, response } = generateQuery({
      prefix: 'query',
      field: $.getField('things'),
      introspectionResponse: $.introspectionResponse,
    })
    expect(query).to.include('($ids: [[ID!]!])')

    const [[{ matrix }]] = response.data.things
    expect(matrix[0][0]).to.be.a('boolean')
  })
})
