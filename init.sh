#!/usr/bin/env bash

# ==============================================================================
# Automotive Spare Parts & Workshop Management System
# Interactive Project Initialization & Production Deployment CLI
#
# Reference Pointer: /home/maxmya/Documents/constitution/AMENDMENTS.md
# Author: Mahmoud Aref <mahmoud.3aaref@gmail.com>
# ==============================================================================

set -eo pipefail

# Text Styling
COLOR_RESET="\033[0m"
COLOR_BOLD="\033[1m"
COLOR_BLUE="\033[34m"
COLOR_CYAN="\033[36m"
COLOR_GREEN="\033[32m"
COLOR_YELLOW="\033[33m"
COLOR_RED="\033[31m"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# ------------------------------------------------------------------------------
# Default Configuration Values
# ------------------------------------------------------------------------------
NON_INTERACTIVE=false
SKIP_BUILD=false

BUSINESS_NAME="مركز وقطع غيار السيارات"
SHOP_ADDRESS="القاهرة، جمهورية مصر العربية"
PHONE_NUMBER="01000000000"
WHATSAPP_NUMBER="01000000000"

ADMIN_USERNAME="admin"
ADMIN_PASSWORD="admin"
ADMIN_FULLNAME="مدير المتجر والمركز"
ADMIN_EMAIL="admin@shop.local"

FRONTEND_PORT="80"
BACKEND_PORT="8080"
POSTGRES_HOST_PORT="5433"
POSTGRES_DB="autoparts_db"
POSTGRES_USER="postgres"
POSTGRES_PASSWORD="postgres"

# ------------------------------------------------------------------------------
# Helper Functions
# ------------------------------------------------------------------------------
print_banner() {
    echo -e "${COLOR_BOLD}${COLOR_BLUE}"
    echo "================================================================================"
    echo "       AUTOMOTIVE SPARE PARTS E-COMMERCE & WORKSHOP MANAGEMENT SYSTEM          "
    echo "                    Production Setup & Deployment CLI                           "
    echo "================================================================================"
    echo -e "${COLOR_RESET}"
}

print_section() {
    echo -e "\n${COLOR_BOLD}${COLOR_CYAN}--- $1 ---${COLOR_RESET}"
}

print_success() {
    echo -e "${COLOR_GREEN}[SUCCESS] $1${COLOR_RESET}"
}

print_info() {
    echo -e "${COLOR_BLUE}[INFO] $1${COLOR_RESET}"
}

print_warning() {
    echo -e "${COLOR_YELLOW}[WARNING] $1${COLOR_RESET}"
}

print_error() {
    echo -e "${COLOR_RED}[ERROR] $1${COLOR_RESET}" >&2
}

prompt_value() {
    local prompt_text="$1"
    local default_val="$2"
    local var_ref="$3"

    if [ "$NON_INTERACTIVE" = true ]; then
        eval "$var_ref=\"$default_val\""
        return
    fi

    echo -ne "${COLOR_BOLD}${prompt_text}${COLOR_RESET} [Default: ${COLOR_YELLOW}${default_val}${COLOR_RESET}]: "
    read -r user_input
    if [ -z "$user_input" ]; then
        eval "$var_ref=\"$default_val\""
    else
        eval "$var_ref=\"$user_input\""
    fi
}

show_help() {
    print_banner
    echo "Usage: ./init.sh [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  -y, --non-interactive        Run with default values without interactive prompts"
    echo "  --skip-build                 Generate .env and update configuration without running Docker"
    echo "  --business-name <name>       Set business/shop title"
    echo "  --address <address>          Set workshop physical address"
    echo "  --phone <phone>              Set customer support phone number"
    echo "  --whatsapp <phone>           Set WhatsApp contact number"
    echo "  --admin-user <username>      Set administrator login username"
    echo "  --admin-pass <password>      Set administrator login password"
    echo "  --admin-name <name>          Set administrator full name"
    echo "  --admin-email <email>        Set administrator email"
    echo "  --frontend-port <port>       Set host port for frontend Nginx (default: 80)"
    echo "  --backend-port <port>        Set host port for Spring Boot API (default: 8080)"
    echo "  --db-port <port>             Set host port for PostgreSQL (default: 5433)"
    echo "  --db-name <name>             Set PostgreSQL database name (default: autoparts_db)"
    echo "  --db-user <user>             Set PostgreSQL database user (default: postgres)"
    echo "  --db-pass <pass>             Set PostgreSQL database password (default: postgres)"
    echo "  -h, --help                   Display this help message and exit"
    echo ""
    exit 0
}

# ------------------------------------------------------------------------------
# Parse Command Line Arguments
# ------------------------------------------------------------------------------
while [[ $# -gt 0 ]]; do
    case "$1" in
        -y|--non-interactive)
            NON_INTERACTIVE=true
            shift
            ;;
        --skip-build)
            SKIP_BUILD=true
            shift
            ;;
        --business-name)
            BUSINESS_NAME="$2"
            shift 2
            ;;
        --address)
            SHOP_ADDRESS="$2"
            shift 2
            ;;
        --phone)
            PHONE_NUMBER="$2"
            shift 2
            ;;
        --whatsapp)
            WHATSAPP_NUMBER="$2"
            shift 2
            ;;
        --admin-user)
            ADMIN_USERNAME="$2"
            shift 2
            ;;
        --admin-pass)
            ADMIN_PASSWORD="$2"
            shift 2
            ;;
        --admin-name)
            ADMIN_FULLNAME="$2"
            shift 2
            ;;
        --admin-email)
            ADMIN_EMAIL="$2"
            shift 2
            ;;
        --frontend-port)
            FRONTEND_PORT="$2"
            shift 2
            ;;
        --backend-port)
            BACKEND_PORT="$2"
            shift 2
            ;;
        --db-port)
            POSTGRES_HOST_PORT="$2"
            shift 2
            ;;
        --db-name)
            POSTGRES_DB="$2"
            shift 2
            ;;
        --db-user)
            POSTGRES_USER="$2"
            shift 2
            ;;
        --db-pass)
            POSTGRES_PASSWORD="$2"
            shift 2
            ;;
        -h|--help)
            show_help
            ;;
        *)
            print_error "Unknown option: $1"
            echo "Run ./init.sh --help for available options."
            exit 1
            ;;
    esac
done

# ------------------------------------------------------------------------------
# Interactive Setup Flow
# ------------------------------------------------------------------------------
print_banner

if [ "$NON_INTERACTIVE" = false ]; then
    print_section "1. Business Identity and Contact Details"
    prompt_value "Enter Business / Store Name" "$BUSINESS_NAME" BUSINESS_NAME
    prompt_value "Enter Workshop / Store Physical Address" "$SHOP_ADDRESS" SHOP_ADDRESS
    prompt_value "Enter Customer Support Phone Number" "$PHONE_NUMBER" PHONE_NUMBER
    prompt_value "Enter WhatsApp Business Contact Number" "$WHATSAPP_NUMBER" WHATSAPP_NUMBER

    print_section "2. System Administrator Account Credentials"
    prompt_value "Enter Administrator Username" "$ADMIN_USERNAME" ADMIN_USERNAME
    prompt_value "Enter Administrator Password" "$ADMIN_PASSWORD" ADMIN_PASSWORD
    prompt_value "Enter Administrator Full Name" "$ADMIN_FULLNAME" ADMIN_FULLNAME
    prompt_value "Enter Administrator Email" "$ADMIN_EMAIL" ADMIN_EMAIL

    print_section "3. Infrastructure & Network Port Allocation"
    prompt_value "Enter Frontend Web Port (HTTP)" "$FRONTEND_PORT" FRONTEND_PORT
    prompt_value "Enter Backend REST API Port" "$BACKEND_PORT" BACKEND_PORT
    prompt_value "Enter PostgreSQL Host Port" "$POSTGRES_HOST_PORT" POSTGRES_HOST_PORT
    prompt_value "Enter PostgreSQL Database Name" "$POSTGRES_DB" POSTGRES_DB
    prompt_value "Enter PostgreSQL Database User" "$POSTGRES_USER" POSTGRES_USER
    prompt_value "Enter PostgreSQL Database Password" "$POSTGRES_PASSWORD" POSTGRES_PASSWORD
fi

# ------------------------------------------------------------------------------
# Generate Secure JWT Secret
# ------------------------------------------------------------------------------
if command -v openssl >/dev/null 2>&1; then
    JWT_SECRET="$(openssl rand -hex 32)"
else
    JWT_SECRET="$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')"
fi

# ------------------------------------------------------------------------------
# Write Environment Configuration (.env)
# ------------------------------------------------------------------------------
print_section "Generating Configuration Files"

cat <<EOF > .env
# Auto-generated by init.sh on $(date -u +"%Y-%m-%dT%H:%M:%SZ")

# Database Configuration
POSTGRES_DB=${POSTGRES_DB}
POSTGRES_USER=${POSTGRES_USER}
POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
POSTGRES_HOST_PORT=${POSTGRES_HOST_PORT}

# Network Ports
BACKEND_PORT=${BACKEND_PORT}
FRONTEND_PORT=${FRONTEND_PORT}

# Security
JWT_SECRET=${JWT_SECRET}

# System Administrator Bootstrap
APP_ADMIN_USERNAME=${ADMIN_USERNAME}
APP_ADMIN_PASSWORD=${ADMIN_PASSWORD}
APP_ADMIN_EMAIL=${ADMIN_EMAIL}
APP_ADMIN_FULLNAME=${ADMIN_FULLNAME}

# Business Metadata
BUSINESS_NAME=${BUSINESS_NAME}
SHOP_ADDRESS=${SHOP_ADDRESS}
PHONE_NUMBER=${PHONE_NUMBER}
WHATSAPP_NUMBER=${WHATSAPP_NUMBER}
EOF

print_success ".env configuration file created successfully."

# ------------------------------------------------------------------------------
# Apply Business Identity Placeholders to Frontend Source
# ------------------------------------------------------------------------------
print_info "Updating frontend business metadata tokens..."

python3 -c "
import os

business_name = '''${BUSINESS_NAME}'''
shop_address = '''${SHOP_ADDRESS}'''
phone_number = '''${PHONE_NUMBER}'''
whatsapp_number = '''${WHATSAPP_NUMBER}'''

files_to_update = [
    'frontend/src/index.html',
    'frontend/src/app/app.component.ts',
    'frontend/src/app/components/navbar/navbar.component.ts',
    'frontend/src/app/components/auth-modal/auth-modal.component.ts'
]

for file_path in files_to_update:
    if os.path.exists(file_path):
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        content = content.replace('[BUSINESS_NAME]', business_name)
        content = content.replace('[SHOP_ADDRESS]', shop_address)
        content = content.replace('[PHONE_NUMBER]', phone_number)
        content = content.replace('[WHATSAPP_NUMBER]', whatsapp_number)
        
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
" 2>/dev/null || true

print_success "Frontend metadata synchronized."

# ------------------------------------------------------------------------------
# Pre-Flight Checks
# ------------------------------------------------------------------------------
if [ "$SKIP_BUILD" = true ]; then
    print_info "Skipping Docker Compose execution (--skip-build flag provided)."
    exit 0
fi

print_section "Executing Pre-Flight Verification"

if ! command -v docker >/dev/null 2>&1; then
    print_error "Docker is not installed or not available in PATH."
    exit 1
fi

if ! docker info >/dev/null 2>&1; then
    print_error "Docker daemon is not running or current user does not have permission."
    exit 1
fi

DOCKER_COMPOSE_CMD=""
if docker compose version >/dev/null 2>&1; then
    DOCKER_COMPOSE_CMD="docker compose"
elif command -v docker-compose >/dev/null 2>&1; then
    DOCKER_COMPOSE_CMD="docker-compose"
else
    print_error "Docker Compose v2 is required but not installed."
    exit 1
fi

print_success "Docker daemon and Compose CLI verified."

# ------------------------------------------------------------------------------
# Launch Docker Compose Stack
# ------------------------------------------------------------------------------
print_section "Building and Launching Production Containers"
print_info "Running: $DOCKER_COMPOSE_CMD up -d --build"

$DOCKER_COMPOSE_CMD up -d --build

# ------------------------------------------------------------------------------
# Container Health Polling & Admin Bootstrap
# ------------------------------------------------------------------------------
print_section "Waiting for Services to Become Healthy"

MAX_RETRIES=30
RETRY_COUNT=0
BACKEND_HEALTHY=false

echo -n "Connecting to Spring Boot backend API..."
while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
    if curl -s -f "http://localhost:${BACKEND_PORT}/api/auth/has-admin" >/dev/null 2>&1; then
        BACKEND_HEALTHY=true
        break
    fi
    echo -n "."
    sleep 2
    RETRY_COUNT=$((RETRY_COUNT + 1))
done
echo ""

if [ "$BACKEND_HEALTHY" = true ]; then
    print_success "Backend service is healthy and accepting connections."

    # Check if admin user exists; if not, bootstrap automatically
    HAS_ADMIN_JSON="$(curl -s "http://localhost:${BACKEND_PORT}/api/auth/has-admin" || echo "{}")"
    if [[ "$HAS_ADMIN_JSON" == *'"hasAdmin":false'* ]] || [[ "$HAS_ADMIN_JSON" == *'"hasAdmin": false'* ]]; then
        print_info "Bootstrapping initial system administrator account..."
        BOOTSTRAP_PAYLOAD=$(cat <<EOF
{
  "username": "${ADMIN_USERNAME}",
  "password": "${ADMIN_PASSWORD}",
  "fullName": "${ADMIN_FULLNAME}",
  "email": "${ADMIN_EMAIL}",
  "phone": "${PHONE_NUMBER}"
}
EOF
)
        BOOTSTRAP_RESP=$(curl -s -X POST "http://localhost:${BACKEND_PORT}/api/auth/bootstrap-admin" \
            -H "Content-Type: application/json" \
            -d "$BOOTSTRAP_PAYLOAD")

        if [[ "$BOOTSTRAP_RESP" == *'"success":true'* ]] || [[ "$BOOTSTRAP_RESP" == *'"success": true'* ]]; then
            print_success "System administrator account '${ADMIN_USERNAME}' provisioned successfully."
        else
            print_warning "Bootstrap response: $BOOTSTRAP_RESP"
        fi
    else
        print_info "System administrator account already exists."
    fi
else
    print_warning "Backend took longer than expected to initialize. Check logs: $DOCKER_COMPOSE_CMD logs -f backend"
fi

# ------------------------------------------------------------------------------
# Summary & Operational Guide
# ------------------------------------------------------------------------------
echo -e "\n${COLOR_BOLD}${COLOR_GREEN}"
echo "================================================================================"
echo "                   DEPLOYMENT INITIALIZATION COMPLETE                          "
echo "================================================================================"
echo -e "${COLOR_RESET}"

echo -e "${COLOR_BOLD}Application Access Endpoints:${COLOR_RESET}"
echo -e "  Customer Storefront:      ${COLOR_CYAN}http://localhost:${FRONTEND_PORT}/${COLOR_RESET}"
echo -e "  Internal Admin Portal:    ${COLOR_CYAN}http://localhost:${FRONTEND_PORT}/ (Login with Admin account)${COLOR_RESET}"
echo -e "  Backend REST API:         ${COLOR_CYAN}http://localhost:${BACKEND_PORT}/api${COLOR_RESET}"
echo -e "  PostgreSQL Database:      ${COLOR_CYAN}localhost:${POSTGRES_HOST_PORT} (DB: ${POSTGRES_DB})${COLOR_RESET}"

echo -e "\n${COLOR_BOLD}Admin Credentials:${COLOR_RESET}"
echo -e "  Username:                 ${COLOR_YELLOW}${ADMIN_USERNAME}${COLOR_RESET}"
echo -e "  Password:                 ${COLOR_YELLOW}${ADMIN_PASSWORD}${COLOR_RESET}"
echo -e "  Email:                    ${COLOR_YELLOW}${ADMIN_EMAIL}${COLOR_RESET}"

echo -e "\n${COLOR_BOLD}Useful Operational Commands:${COLOR_RESET}"
echo -e "  View running containers:  ${COLOR_BLUE}$DOCKER_COMPOSE_CMD ps${COLOR_RESET}"
echo -e "  Tail live system logs:    ${COLOR_BLUE}$DOCKER_COMPOSE_CMD logs -f${COLOR_RESET}"
echo -e "  Restart all services:     ${COLOR_BLUE}$DOCKER_COMPOSE_CMD restart${COLOR_RESET}"
echo -e "  Stop stack:               ${COLOR_BLUE}$DOCKER_COMPOSE_CMD down${COLOR_RESET}"
echo ""
