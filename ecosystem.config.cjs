module.exports = {
  apps: [{
    name: 'bot-rafaela',
    script: 'src/index.js',
    cwd: __dirname,
    interpreter: '/tmp/node-v20.11.0-linux-x64/bin/node',
    instances: 1,
    exec_mode: 'fork',
    autorestart: true,
    watch: false,
    max_memory_restart: '300M',
    env: {
      NODE_ENV: 'production'
    },
    error_file: './logs/error.log',
    out_file: './logs/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss',
    merge_logs: true,
    max_restarts: 10,
    restart_delay: 5000
  }]
};
