pipeline {
    agent any

    options {
        skipDefaultCheckout()
    }

    environment {
        PATH = "/Users/mansoor/.nvm/versions/node/v22.22.0/bin:${env.PATH}"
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
    }
}
