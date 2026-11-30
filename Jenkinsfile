
pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                echo 'Source code checked out from GitHub'
            }
        }

        stage('Build Docker Image') {
            steps {
                bat '"C:\\Users\\lenovo\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker.exe" build -t url-shortener:jenkins ./app'
            }
        }

        stage('Validate Docker Compose') {
            steps {
                bat '"C:\\Users\\lenovo\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker-compose.exe" config'
            }
        }
    }
}

