import * as interpolation from 'dist/lib/interpolation'

const TEST_ENV_PREFIX = 'spectaqltest'

describe('interpolation', function () {
  describe('substituteEnvOnObject', function () {
    beforeEach(function () {
      const env = $.env
      for (const [key, value] of Object.entries(env)) {
        process.env[`${TEST_ENV_PREFIX}_${key}`] = value
      }
    })

    afterEach(function () {
      const env = $.env
      for (const key of Object.keys(env)) {
        delete process.env[`${TEST_ENV_PREFIX}_${key}`]
      }
    })

    def('env', () => ({
      SOME_VAR: 'it worked',
      URL_VAR: 'https://something.org',
      DOLLAR_VAR: "pa$$-$&-$'-$`-$",
    }))

    it('substitutes things from the environment', function () {
      function generateNormal() {
        return {
          normalString: 'one',
          normalArray: ['one', 1],
          normalObject: {
            nestedNormalString: 'one',
            nestedNormalArray: ['one', 1],
          },
        }
      }
      const obj = {
        ...generateNormal(),
        substituteString: '${spectaqltest_SOME_VAR}',
        substituteArray: ['one', '${spectaqltest_SOME_VAR}'],
        substituteObject: {
          ...generateNormal(),
          substituteString: '${spectaqltest_SOME_VAR}',
          substituteArray: ['one', '${spectaqltest_SOME_VAR}'],
        },
        substituteStringDefault:
          '${spectaqltest_SOME_NON_EXISTENT_VAR:-defaulted}',
        substituteArrayDefault: [
          'one',
          '${spectaqltest_SOME_NON_EXISTENT_VAR:-defaulted}',
        ],
        substituteObjectDefault: {
          ...generateNormal(),
          substituteStringDefault:
            '${spectaqltest_SOME_NON_EXISTENT_VAR:-defaulted}',
          substituteArrayDefault: [
            'one',
            '${spectaqltest_SOME_NON_EXISTENT_VAR:-defaulted}',
          ],
        },
        substituteUrlDefault:
          '${spectaqltest_SOME_NON_EXISTENT_VAR:-http://example.com}',
        substituteUrlPresent:
          '${spectaqltest_URL_VAR:-http://example.com}',
      }

      const substitutedObject = interpolation.substituteEnvOnObject(obj)

      expect(substitutedObject).to.deep.equal({
        normalString: 'one',
        normalArray: ['one', 1],
        normalObject: {
          nestedNormalString: 'one',
          nestedNormalArray: ['one', 1],
        },
        substituteString: 'it worked',
        substituteArray: ['one', 'it worked'],
        substituteObject: {
          normalString: 'one',
          normalArray: ['one', 1],
          normalObject: {
            nestedNormalString: 'one',
            nestedNormalArray: ['one', 1],
          },
          substituteString: 'it worked',
          substituteArray: ['one', 'it worked'],
        },
        substituteStringDefault: 'defaulted',
        substituteArrayDefault: ['one', 'defaulted'],
        substituteObjectDefault: {
          normalString: 'one',
          normalArray: ['one', 1],
          normalObject: {
            nestedNormalString: 'one',
            nestedNormalArray: ['one', 1],
          },
          substituteStringDefault: 'defaulted',
          substituteArrayDefault: ['one', 'defaulted'],
        },
        substituteUrlDefault: 'http://example.com',
        substituteUrlPresent: 'https://something.org',
      })
    })

    it('leaves a dollar sign that has no variable name after it', function () {
      const obj = {
        price: 'From 5$ a month',
        code: 'Use $.ajax() or $(el)',
        regex: '^[a-z]+$',
        alone: '$',
        double: '$$',
        emptyBraces: '${}',
        before: '5$ for ${spectaqltest_SOME_VAR}',
        after: '${spectaqltest_SOME_VAR} for 5$',
        escaped: '5\\$',
      }

      expect(interpolation.substituteEnvOnObject(obj)).to.deep.equal({
        price: 'From 5$ a month',
        code: 'Use $.ajax() or $(el)',
        regex: '^[a-z]+$',
        alone: '$',
        double: '$$',
        emptyBraces: '${}',
        before: '5$ for it worked',
        after: 'it worked for 5$',
        escaped: '5$',
      })
    })

    it('keeps the dollar signs in the value of a variable or a default', function () {
      const obj = {
        fromEnv: 'Bearer ${spectaqltest_DOLLAR_VAR}!',
        fromEnvNoBraces: 'Bearer $spectaqltest_DOLLAR_VAR!',
        fromDefault: '${spectaqltest_SOME_NON_EXISTENT_VAR:-5$}',
        fromDefaultDouble:
          'costs ${spectaqltest_SOME_NON_EXISTENT_VAR:-$$} now',
        escaped: '\\${X:-$&}',
      }

      expect(interpolation.substituteEnvOnObject(obj)).to.deep.equal({
        fromEnv: "Bearer pa$$-$&-$'-$`-$!",
        fromEnvNoBraces: "Bearer pa$$-$&-$'-$`-$!",
        fromDefault: '5$',
        fromDefaultDouble: 'costs $$ now',
        escaped: '${X:-$&}',
      })
    })
  })
})
