module.exports = {
  apps: [
    {
      name: "maternity",
      script: "dist/index.cjs",
      cwd: "/var/www/maternity",
      instances: 1,
      exec_mode: "fork",
      max_memory_restart: "500M",
      env: {
        NODE_ENV: "production",
      },
      error_file: "/var/www/maternity/logs/pm2-error.log",
      out_file: "/var/www/maternity/logs/pm2-out.log",
      merge_logs: true,
      time: true,
    },
  ],
};
