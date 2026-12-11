#### Publishing beta releases:

Regular releases are automated; see "Releasing" in the main README. For a beta, use Changesets pre-release mode on a branch:

- `yarn changeset pre enter beta`
- `yarn changeset` to add changesets as usual
- Merge to `main`: the "Version Packages" PR versions as `M.m.p-beta.x`, and merging it publishes under the `beta` dist-tag
- `yarn changeset pre exit` when done, so the next release is a regular one
