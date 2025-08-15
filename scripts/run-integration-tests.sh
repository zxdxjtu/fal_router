#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 FAL AI Integration Test Runner${NC}"
echo "================================================="

# Check if FAL_KEY is set
if [ -z "$FAL_KEY" ]; then
    echo -e "${RED}❌ Error: FAL_KEY environment variable is not set${NC}"
    echo ""
    echo -e "${YELLOW}To run integration tests:${NC}"
    echo "1. Get your API key from https://www.fal.ai/"
    echo "2. Export the key: export FAL_KEY=\"your_fal_api_key_here\""
    echo "3. Run this script again"
    echo ""
    echo -e "${YELLOW}Or run with inline key:${NC}"
    echo "FAL_KEY=\"your_key_here\" ./scripts/run-integration-tests.sh"
    exit 1
fi

echo -e "${GREEN}✅ FAL_KEY is set${NC}"
echo ""

# Create test assets directory
mkdir -p src/test_assets

echo -e "${YELLOW}📋 Available integration tests:${NC}"
echo "1. Text-to-Image: Puppies on school bus"
echo "2. Text-to-Video: Cat food delivery"  
echo "3. Image-to-Video: Magical forest animation"
echo "4. Multi-Image Video: Adventure story"
echo "5. Storyboard: Robot chef & Space adventure"
echo ""

# Ask user which test to run
if [ "$1" = "all" ]; then
    echo -e "${YELLOW}🎯 Running ALL integration tests...${NC}"
    npm run test:integration
elif [ -n "$1" ]; then
    echo -e "${YELLOW}🎯 Running specific test: $1${NC}"
    npm run test:integration -- --testNamePattern="$1"
else
    echo -e "${YELLOW}Which test would you like to run?${NC}"
    echo "Choose: all, image, video, animation, story, storyboard"
    echo "Or press Enter to run all tests..."
    read -r choice
    
    case $choice in
        "image"|"puppies")
            npm run test:integration -- --testNamePattern="puppies on school bus"
            ;;
        "video"|"cat")
            npm run test:integration -- --testNamePattern="cat delivering food"
            ;;
        "animation"|"forest")
            npm run test:integration -- --testNamePattern="magical forest scene"
            ;;
        "story"|"adventure")
            npm run test:integration -- --testNamePattern="adventure tale"
            ;;
        "storyboard"|"robot")
            npm run test:integration -- --testNamePattern="robot chef"
            ;;
        "all"|"")
            npm run test:integration
            ;;
        *)
            echo -e "${RED}Invalid choice. Running all tests...${NC}"
            npm run test:integration
            ;;
    esac
fi

echo ""
echo -e "${GREEN}📁 Generated content saved in: src/test_assets/${NC}"
echo -e "${YELLOW}🔍 Check the directory for images and videos!${NC}"