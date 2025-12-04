#!/bin/bash

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}======================================"
echo -e "  Home Library Service Deployment"
echo -e "======================================${NC}\n"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker is not installed. Please install Docker first.${NC}"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose is not installed. Please install Docker Compose first.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Docker and Docker Compose are installed${NC}\n"

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env file not found. Creating from .env.example...${NC}"
    cp .env.example .env
    echo -e "${GREEN}✅ .env file created. Please review and update if needed.${NC}\n"
fi

# Ask user what to do
echo -e "${YELLOW}What would you like to do?${NC}"
echo "1) Build and start services"
echo "2) Stop services"
echo "3) Restart services"
echo "4) View logs"
echo "5) Clean up (remove containers and volumes)"
echo "6) Build and push to Docker Hub"
read -p "Enter your choice (1-6): " choice

case $choice in
    1)
        echo -e "\n${GREEN}Building and starting services...${NC}"
        docker-compose up -d --build
        
        echo -e "\n${GREEN}Waiting for services to be ready...${NC}"
        sleep 10
        
        echo -e "\n${GREEN}Checking service status:${NC}"
        docker-compose ps
        
        echo -e "\n${GREEN}✅ Services are running!${NC}"
        echo -e "API: http://localhost:4000"
        echo -e "PostgreSQL: localhost:5432"
        echo -e "\nTo view logs: ${YELLOW}docker-compose logs -f${NC}"
        ;;
    
    2)
        echo -e "\n${GREEN}Stopping services...${NC}"
        docker-compose down
        echo -e "${GREEN}✅ Services stopped${NC}"
        ;;
    
    3)
        echo -e "\n${GREEN}Restarting services...${NC}"
        docker-compose restart
        echo -e "${GREEN}✅ Services restarted${NC}"
        ;;
    
    4)
        echo -e "\n${GREEN}Viewing logs (Ctrl+C to exit)...${NC}"
        docker-compose logs -f
        ;;
    
    5)
        echo -e "\n${RED}⚠️  WARNING: This will remove all containers and volumes (data will be lost!)${NC}"
        read -p "Are you sure? (yes/no): " confirm
        if [ "$confirm" == "yes" ]; then
            docker-compose down -v
            echo -e "${GREEN}✅ Cleanup completed${NC}"
        else
            echo -e "${YELLOW}Cleanup cancelled${NC}"
        fi
        ;;
    
    6)
        read -p "Enter your Docker Hub username: " username
        read -p "Enter tag version (default: latest): " version
        version=${version:-latest}
        
        echo -e "\n${GREEN}Building image...${NC}"
        docker build -t home-library-service:$version .
        
        echo -e "\n${GREEN}Tagging image...${NC}"
        docker tag home-library-service:$version $username/home-library-service:$version
        
        echo -e "\n${GREEN}Scanning for vulnerabilities...${NC}"
        docker scan home-library-service:$version || echo -e "${YELLOW}⚠️  Scan failed or not available${NC}"
        
        echo -e "\n${GREEN}Pushing to Docker Hub...${NC}"
        docker login
        docker push $username/home-library-service:$version
        
        echo -e "\n${GREEN}✅ Image pushed successfully!${NC}"
        echo -e "Image: ${YELLOW}$username/home-library-service:$version${NC}"
        ;;
    
    *)
        echo -e "${RED}Invalid choice${NC}"
        exit 1
        ;;
esac

echo -e "\n${GREEN}======================================"
echo -e "  Done!"
echo -e "======================================${NC}"
