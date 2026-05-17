#!/bin/bash

set -e

# Configuration
DOMAIN="${1:?Domain name required. Usage: $0 domain.com}"
SSL_DIR="./ssl"
CERT_DIR="$SSL_DIR/certs"
EMAIL="${EMAIL:-admin@$DOMAIN}"
DAYS_VALID="${DAYS_VALID:=365}"

mkdir -p "$CERT_DIR"

echo "🔒 Setting up SSL certificates for $DOMAIN"

# Check if certificates already exist
if [ -f "$CERT_DIR/cert.pem" ] && [ -f "$CERT_DIR/key.pem" ]; then
  echo "⚠️  Certificate files already exist. Backing up..."
  mv "$CERT_DIR/cert.pem" "$CERT_DIR/cert.pem.bak"
  mv "$CERT_DIR/key.pem" "$CERT_DIR/key.pem.bak"
fi

# Option 1: Using Let's Encrypt (requires certbot)
if command -v certbot &> /dev/null; then
  echo "Using Let's Encrypt (certbot)..."
  certbot certonly \
    --standalone \
    --agree-tos \
    --no-eff-email \
    -m "$EMAIL" \
    -d "$DOMAIN" \
    -d "www.$DOMAIN" \
    --cert-path "$CERT_DIR/cert.pem" \
    --key-path "$CERT_DIR/key.pem"

  chmod 644 "$CERT_DIR/cert.pem"
  chmod 600 "$CERT_DIR/key.pem"

  echo "✅ Let's Encrypt certificate installed"
else
  echo "Certbot not found. Generating self-signed certificate..."

  # Generate self-signed certificate
  openssl req -x509 \
    -newkey rsa:4096 \
    -keyout "$CERT_DIR/key.pem" \
    -out "$CERT_DIR/cert.pem" \
    -days "$DAYS_VALID" \
    -nodes \
    -subj "/C=US/ST=State/L=City/O=Organization/CN=$DOMAIN"

  echo "⚠️  Self-signed certificate generated (not suitable for production)"
fi

# Generate DH parameters for Perfect Forward Secrecy
if [ ! -f "$SSL_DIR/dhparam.pem" ]; then
  echo "Generating DH parameters (this may take a while)..."
  openssl dhparam -out "$SSL_DIR/dhparam.pem" 2048
fi

# Verify certificates
echo ""
echo "Certificate information:"
openssl x509 -in "$CERT_DIR/cert.pem" -text -noout | grep -E "Subject:|Issuer:|Not Before|Not After"

# Setup auto-renewal for Let's Encrypt
if command -v certbot &> /dev/null; then
  echo "Setting up certificate auto-renewal..."

  # Create renewal script
  cat > "$SSL_DIR/renew-cert.sh" << 'EOF'
#!/bin/bash
certbot renew --quiet
docker exec climateguard-nginx nginx -s reload
EOF

  chmod +x "$SSL_DIR/renew-cert.sh"

  # Add to crontab
  CRON_JOB="0 2 * * * $PWD/$SSL_DIR/renew-cert.sh"
  (crontab -l 2>/dev/null | grep -v "$CRON_JOB"; echo "$CRON_JOB") | crontab -

  echo "✅ Auto-renewal cron job configured"
fi

echo "✅ SSL setup completed"
echo ""
echo "Certificates located at:"
echo "  - Certificate: $CERT_DIR/cert.pem"
echo "  - Private Key: $CERT_DIR/key.pem"
echo "  - DH Parameters: $SSL_DIR/dhparam.pem"
