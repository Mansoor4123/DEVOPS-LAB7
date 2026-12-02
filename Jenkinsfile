pipeline {
    agent any

    options {
        skipDefaultCheckout()
    }

    // CI trigger: check GitHub for new commits about every 2 minutes
    triggers {
        pollSCM('H/2 * * * *')
    }

    environment {
        PATH = "/Users/mansoor/.nvm/versions/node/v22.22.0/bin:${env.PATH}"
        APP_PORT = '3000'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        stage('Install') {
            steps {
                sh 'npm ci'
            }
        }
        stage('Test') {
            steps {
                sh 'npm test'
            }
        }
        // CD: only reached if every test passed
        stage('Deploy') {
            steps {
                sh '''
                    DEPLOY_DIR="$HOME/taskflow-deploy"
                    mkdir -p "$DEPLOY_DIR"

                    # stop the previously deployed version, if any
                    if [ -f "$DEPLOY_DIR/app.pid" ]; then
                        kill "$(cat "$DEPLOY_DIR/app.pid")" 2>/dev/null || true
                        sleep 1
                    fi

                    # copy the tested code to the deploy folder
                    rsync -a --delete --exclude .git --exclude node_modules \
                        --exclude app.pid --exclude app.log ./ "$DEPLOY_DIR/"

                    # start it in the background; dontKillMe stops Jenkins
                    # from killing the app when the build finishes
                    cd "$DEPLOY_DIR"
                    JENKINS_NODE_COOKIE=dontKillMe PORT=$APP_PORT \
                        nohup node server.js > app.log 2>&1 &
                    echo $! > app.pid
                    sleep 2
                    kill -0 "$(cat app.pid)" || { cat app.log; exit 1; }
                '''
            }
        }
        stage('Smoke Test') {
            steps {
                sh 'curl --fail --retry 10 --retry-delay 1 --retry-connrefused http://localhost:$APP_PORT/health'
            }
        }
    }

    post {
        success {
            echo "Deployed: TaskFlow is running at http://localhost:${APP_PORT}"
        }
    }
}
