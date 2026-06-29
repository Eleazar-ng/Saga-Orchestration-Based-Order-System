// webpack.config.cjs
module.exports = (options, webpack) => {
  return {
    ...options,
    resolve: {
      ...options.resolve,
      extensionAlias: {
        '.js': ['.ts', '.tsx', '.js', '.jsx'], // 👈 Maps .js imports to look for .ts files
      },
    },
  };
};