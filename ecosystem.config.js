module.exports = {
  apps: [
    {
      name: 'knowledge-app',
      script: 'node_modules/next/dist/bin/next',
      args: 'start',
      env: {
        PORT: 6904,
        NODE_ENV: 'production',
        HOST: '0.0.0.0'  // 添加这一行
      },
    },
  ],
};