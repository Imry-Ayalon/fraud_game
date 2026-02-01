# Red Team: Financial Defense - EC2 Deployment Guide

## Prerequisites

- AWS Account with EC2 access
- Domain name (optional, but recommended for SSL)
- SSH key pair for EC2

## EC2 Instance Setup

### 1. Launch EC2 Instance

- **Region**: eu-central-1 (Frankfurt)
- **AMI**: Amazon Linux 2023
- **Instance Type**: t3.small (2 vCPU, 2 GiB)
- **Storage**: 8 GB gp3
- **Security Group**:
  - SSH (22) - Your IP only
  - HTTP (80) - Anywhere
  - HTTPS (443) - Anywhere

### 2. Connect to Instance

```bash
ssh -i your-key.pem ec2-user@YOUR_EC2_IP
```

### 3. Install Dependencies

```bash
# Update system
sudo dnf update -y

# Install Python 3.11 and Nginx
sudo dnf install -y python3.11 python3.11-pip nginx git

# Install Certbot for SSL
sudo dnf install -y certbot python3-certbot-nginx
```

### 4. Deploy Application

```bash
# Clone repository (or upload files)
cd /home/ec2-user
git clone YOUR_REPO_URL fraud_game
cd fraud_game

# Create virtual environment
python3.11 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create log directory
sudo mkdir -p /var/log/fraud-game
sudo chown ec2-user:ec2-user /var/log/fraud-game
```

### 5. Configure systemd Service

```bash
# Copy service file
sudo cp deploy/fraud-game.service /etc/systemd/system/

# Reload systemd
sudo systemctl daemon-reload

# Enable and start service
sudo systemctl enable fraud-game
sudo systemctl start fraud-game

# Check status
sudo systemctl status fraud-game
```

### 6. Configure Nginx

```bash
# Edit nginx.conf - replace YOUR_DOMAIN with your domain
sudo cp nginx.conf /etc/nginx/nginx.conf

# For initial setup without SSL (HTTP only):
# Comment out the SSL server block and modify HTTP block

# Test configuration
sudo nginx -t

# Start Nginx
sudo systemctl enable nginx
sudo systemctl start nginx
```

### 7. Setup SSL with Let's Encrypt

```bash
# Get certificate (replace with your domain)
sudo certbot --nginx -d yourdomain.com

# Auto-renewal is configured automatically
# Test renewal:
sudo certbot renew --dry-run
```

## Without Domain (HTTP Only)

If you don't have a domain, use the simplified nginx config:

```nginx
# /etc/nginx/nginx.conf (simplified for HTTP only)
events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    
    upstream fraud_game {
        server 127.0.0.1:8000;
    }
    
    server {
        listen 80;
        server_name _;
        
        location /static/ {
            alias /home/ec2-user/fraud_game/static/;
        }
        
        location / {
            proxy_pass http://fraud_game;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
        }
    }
}
```

## Quick Commands

```bash
# View logs
sudo journalctl -u fraud-game -f

# Restart application
sudo systemctl restart fraud-game

# Restart Nginx
sudo systemctl restart nginx

# Check application health
curl http://localhost:8000/health
```

## Monitoring

### CloudWatch (Free Tier)

1. Go to CloudWatch in AWS Console
2. Create Dashboard
3. Add EC2 metrics:
   - CPUUtilization
   - NetworkIn/Out
   - StatusCheckFailed

### AWS Budgets

1. Go to Billing → Budgets
2. Create budget: $10/month alert
3. Set email notifications

## Security Notes

- The application stores **NO user data** on the server
- All game state is in client localStorage
- No PII is collected
- No database required

## Costs

- t3.small: ~$15/month (on-demand)
- With free tier credits: Potentially free for first year
- Data transfer: Minimal for classroom use

## Hebrew Font Support

The application includes Google Fonts for Hebrew (Heebo). Ensure the EC2 security group allows outbound HTTPS (443) for font loading.
