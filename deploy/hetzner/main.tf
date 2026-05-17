terraform {
  required_version = ">= 1.0"

  required_providers {
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "~> 1.43.0"
    }
  }

  backend "s3" {
    bucket         = "climateguard-terraform-state"
    key            = "hetzner/terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true
    dynamodb_table = "terraform-locks"
  }
}

provider "hcloud" {
  token = var.hcloud_token
}

# SSH Key
resource "hcloud_ssh_key" "deploy" {
  name       = "climateguard-deploy"
  public_key = file(var.ssh_public_key_path)
}

# Network
resource "hcloud_network" "climateguard" {
  name     = "climateguard-network"
  ip_range = "10.0.0.0/16"
}

resource "hcloud_network_subnet" "climateguard" {
  network_id   = hcloud_network.climateguard.id
  type         = "cloud"
  network_zone = "eu-central"
  ip_range     = "10.0.1.0/24"
}

# Firewall
resource "hcloud_firewall" "climateguard" {
  name = "climateguard-firewall"

  rules = [
    # SSH
    {
      direction = "in"
      port      = "22"
      protocol  = "tcp"
      source_ips = [
        "0.0.0.0/0",
        "::/0",
      ]
    },
    # HTTP
    {
      direction = "in"
      port      = "80"
      protocol  = "tcp"
      source_ips = [
        "0.0.0.0/0",
        "::/0",
      ]
    },
    # HTTPS
    {
      direction = "in"
      port      = "443"
      protocol  = "tcp"
      source_ips = [
        "0.0.0.0/0",
        "::/0",
      ]
    },
    # Monitoring (internal only)
    {
      direction = "in"
      port      = "9090"
      protocol  = "tcp"
      source_ips = [
        "10.0.0.0/16",
      ]
    },
  ]
}

# Primary Server
resource "hcloud_server" "climateguard_primary" {
  name              = "climateguard-primary"
  server_type       = var.server_type
  image             = "ubuntu-22.04"
  location          = "fsn1"
  ssh_keys          = [hcloud_ssh_key.deploy.id]
  firewall_ids      = [hcloud_firewall.climateguard.id]
  public_net {
    ipv4_enabled = true
    ipv6_enabled = true
  }

  network {
    network_id = hcloud_network.climateguard.id
    ip         = "10.0.1.10"
  }

  user_data = templatefile("${path.module}/cloud-init.yaml", {
    REPO_URL                   = var.repo_url
    SSH_PUBLIC_KEY             = file(var.ssh_public_key_path)
    DB_PASSWORD                = var.db_password
    REDIS_PASSWORD             = var.redis_password
    JWT_SECRET                 = var.jwt_secret
    JWT_REFRESH_SECRET         = var.jwt_refresh_secret
    ANTHROPIC_API_KEY          = var.anthropic_api_key
    OPENWEATHER_API_KEY        = var.openweather_api_key
    SENTRY_API_DSN             = var.sentry_api_dsn
    GRAFANA_PASSWORD           = var.grafana_password
    AWS_ACCESS_KEY_ID          = var.aws_access_key_id
    AWS_SECRET_ACCESS_KEY      = var.aws_secret_access_key
    CLOUDFLARE_EMAIL           = var.cloudflare_email
    CLOUDFLARE_API_KEY         = var.cloudflare_api_key
  })

  depends_on = [hcloud_firewall.climateguard]
}

# Floating IP for DNS management
resource "hcloud_floating_ip" "climateguard" {
  name              = "climateguard-ip"
  type              = "ipv4"
  home_region       = "fsn1"
  server_id         = hcloud_server.climateguard_primary.id
  delete_protection = true

  depends_on = [hcloud_server.climateguard_primary]
}

# Volume for persistent data
resource "hcloud_volume" "climateguard_data" {
  name              = "climateguard-data"
  size              = 100
  server_id         = hcloud_server.climateguard_primary.id
  format            = "ext4"
  automount         = true
  delete_protection = true
}

# Snapshot for backup
resource "hcloud_volume_attachment" "climateguard_data" {
  volume_id = hcloud_volume.climateguard_data.id
  server_id = hcloud_server.climateguard_primary.id
}

# Snapshot schedule (via automation)
# Note: Hetzner Cloud doesn't support automatic snapshots via Terraform
# Use the Hetzner Cloud Console or API for automated snapshots

output "server_ip" {
  description = "Public IP address of the server"
  value       = hcloud_floating_ip.climateguard.ip_address
}

output "server_name" {
  description = "Name of the server"
  value       = hcloud_server.climateguard_primary.name
}

output "server_status" {
  description = "Status of the server"
  value       = hcloud_server.climateguard_primary.status
}
