/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-cycles',
      severity: 'error',
      comment: 'No import cycles anywhere, including between modules.',
      from: {},
      to: { circular: true },
    },
    {
      name: 'module-internals-from-other-module',
      severity: 'error',
      comment: "A module may use another module only through that module's index.ts.",
      from: { path: '^src/modules/([^/]+)/' },
      to: {
        path: '^src/modules/[^/]+/',
        pathNot: ['^src/modules/$1/', '^src/modules/[^/]+/index\\.ts$'],
      },
    },
    {
      name: 'module-internals-from-outside',
      severity: 'error',
      comment: 'Code outside src/modules/ may use a module only through its index.ts.',
      from: { pathNot: '^src/modules/' },
      to: { path: '^src/modules/[^/]+/', pathNot: '^src/modules/[^/]+/index\\.ts$' },
    },
    {
      name: 'module-tests-through-interface',
      severity: 'error',
      comment: "A module's tests/ go through its index.ts (and HTTP routes), not its internals.",
      from: { path: '^src/modules/([^/]+)/tests/' },
      to: {
        path: '^src/modules/$1/',
        pathNot: ['^src/modules/$1/index\\.ts$', '^src/modules/$1/tests/'],
      },
    },
    {
      name: 'domain-is-pure',
      severity: 'error',
      comment:
        'domain/ has no framework, database or other layer imports: only its own domain/ and src/shared/.',
      from: { path: '^src/modules/([^/]+)/domain/' },
      to: { pathNot: ['^src/modules/$1/domain/', '^src/shared/'] },
    },
    {
      name: 'application-not-interfaces',
      severity: 'error',
      comment: 'Dependencies point inward: application/ never imports interfaces/.',
      from: { path: '^src/modules/([^/]+)/application/' },
      to: { path: '^src/modules/$1/interfaces/' },
    },
    {
      name: 'infrastructure-not-outer-layers',
      severity: 'error',
      comment: 'infrastructure/ never imports application/ or interfaces/.',
      from: { path: '^src/modules/([^/]+)/infrastructure/' },
      to: { path: '^src/modules/$1/(application|interfaces)/' },
    },
    {
      name: 'platform-not-modules',
      severity: 'error',
      comment: 'platform/ is plumbing and never imports a module.',
      from: { path: '^src/platform/' },
      to: { path: '^src/modules/' },
    },
    {
      name: 'shared-imports-nothing-internal',
      severity: 'error',
      comment: 'shared/ imports no module and no platform code.',
      from: { path: '^src/shared/' },
      to: { path: '^src/(modules|platform)/' },
    },
    {
      name: 'not-to-unresolvable',
      severity: 'error',
      from: {},
      to: { couldNotResolve: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
    },
  },
};
