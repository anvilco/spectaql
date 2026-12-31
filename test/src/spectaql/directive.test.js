import { makeExecutableSchema } from '@graphql-tools/schema'

import {
  generateSpectaqlDirectiveSupport,
  generateSpectaqlSdl,
} from 'dist/spectaql/directive'

describe('directive', function () {
  // Returns the example that ends up in the metadata of the first (and only) directable
  function getExample(type, value) {
    const { transformer, directables } = generateSpectaqlDirectiveSupport()
    transformer(
      makeExecutableSchema({
        typeDefs: `
          ${generateSpectaqlSdl()}
          type Query {
            myField(
              myArg: ${type} @spectaql(options: [{ key: "example", value: ${JSON.stringify(
          value
        )} }])
            ): String
          }
        `,
      })
    )
    expect(directables).to.be.an('array').of.length(1)
    return directables[0].directive.example
  }

  describe('example', function () {
    it('keeps the example of a String as a String', function () {
      expect(getExample('String', '303404673001200000000002')).to.equal(
        '303404673001200000000002'
      )
      expect(getExample('String!', '1e3')).to.equal('1e3')
      expect(getExample('String!', '1.10')).to.equal('1.10')
      expect(getExample('String', 'true')).to.equal('true')
      expect(getExample('String', '{"a": 1}')).to.equal('{"a": 1}')
    })

    it('still accepts a quoted String, plain text and null', function () {
      expect(getExample('String', '"42"')).to.equal('42')
      expect(getExample('String', 'some text')).to.equal('some text')
      expect(getExample('String', 'null')).to.equal(null)
    })

    it('still parses the examples of other types', function () {
      expect(getExample('Int', '42')).to.equal(42)
      expect(getExample('Boolean!', 'true')).to.equal(true)
      expect(getExample('[String]', '["a", "b"]')).to.eql(['a', 'b'])
    })
  })
})
