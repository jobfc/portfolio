terraform {
  required_version = ">= 1.6.0"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 6.0"
    }
  }

  # Uncomment and configure for encrypted remote state locking in production:
  # backend "gcs" {
  #   bucket = "your-terraform-state-bucket"
  #   prefix = "portfolio/prod"
  # }
}

variable "project_id" {
  description = "Google Cloud Project ID"
  type        = string
}

variable "region" {
  description = "Cloud Run and Artifact Registry region"
  type        = string
  default     = "us-central1"
}

variable "service_name" {
  description = "Cloud Run service name"
  type        = string
  default     = "job-fc-portfolio"
}

variable "artifact_repo_id" {
  description = "Artifact Registry Docker repository ID"
  type        = string
  default     = "portfolio"
}

variable "image_url" {
  description = "Immutable SHA-tagged container image URL in Artifact Registry"
  type        = string
}

variable "github_username" {
  description = "Optional public GitHub username for live stats API"
  type        = string
  default     = ""
}

variable "allowed_origin" {
  description = "Comma-separated allowed CORS origins (e.g. https://yourdomain.com)"
  type        = string
  default     = ""
}

variable "deployment_health_urls" {
  description = "Optional comma-separated public deployment health check URLs"
  type        = string
  default     = ""
}

variable "min_instances" {
  description = "Minimum Cloud Run instances (0 keeps idle cost minimal)"
  type        = number
  default     = 0
}

variable "max_instances" {
  description = "Maximum Cloud Run instances (hard billing safety cap)"
  type        = number
  default     = 3
}

variable "enable_cloud_sql" {
  description = "Provision a Cloud SQL PostgreSQL instance (db-f1-micro) for managed persistence"
  type        = bool
  default     = true
}

variable "allow_public_invoker" {
  description = "Allow unauthenticated public HTTPS traffic to Cloud Run"
  type        = bool
  default     = true
}

provider "google" {
  project = var.project_id
  region  = var.region
}

resource "google_project_service" "apis" {
  for_each = toset([
    "run.googleapis.com",
    "artifactregistry.googleapis.com",
    "secretmanager.googleapis.com",
    "sqladmin.googleapis.com",
  ])
  service            = each.value
  disable_on_destroy = false
}

resource "google_artifact_registry_repository" "portfolio" {
  location      = var.region
  repository_id = var.artifact_repo_id
  description   = "Container images for Job F C engineering portfolio"
  format        = "DOCKER"

  depends_on = [google_project_service.apis]
}

# Dedicated least-privilege runtime service account
resource "google_service_account" "runtime" {
  account_id   = "${var.service_name}-rt"
  display_name = "Portfolio Cloud Run Runtime"
}

# Secrets created in Secret Manager — populate versions manually or via secure CLI, never in Terraform code
resource "google_secret_manager_secret" "admin_token" {
  secret_id = "${var.service_name}-admin-token"
  replication {
    auto {}
  }
  depends_on = [google_project_service.apis]
}

resource "google_secret_manager_secret" "database_url" {
  secret_id = "${var.service_name}-database-url"
  replication {
    auto {}
  }
  depends_on = [google_project_service.apis]
}

resource "google_secret_manager_secret_iam_member" "runtime_admin_token" {
  secret_id = google_secret_manager_secret.admin_token.id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.runtime.email}"
}

resource "google_secret_manager_secret_iam_member" "runtime_database_url" {
  secret_id = google_secret_manager_secret.database_url.id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.runtime.email}"
}

resource "google_project_iam_member" "runtime_cloudsql_client" {
  count   = var.enable_cloud_sql ? 1 : 0
  project = var.project_id
  role    = "roles/cloudsql.client"
  member  = "serviceAccount:${google_service_account.runtime.email}"
}

resource "google_sql_database_instance" "portfolio" {
  count            = var.enable_cloud_sql ? 1 : 0
  name             = "${var.service_name}-pg"
  database_version = "POSTGRES_16"
  region           = var.region

  settings {
    tier              = "db-f1-micro"
    availability_type = "ZONAL"
    disk_size         = 10
    disk_type         = "PD_SSD"

    backup_configuration {
      enabled = true
    }

    insights_config {
      query_insights_enabled = true
    }
  }

  deletion_protection = true
  depends_on          = [google_project_service.apis]
}

resource "google_sql_database" "portfolio_db" {
  count    = var.enable_cloud_sql ? 1 : 0
  name     = "portfolio"
  instance = google_sql_database_instance.portfolio[0].name
}

resource "google_cloud_run_v2_service" "portfolio" {
  name     = var.service_name
  location = var.region
  ingress  = "INGRESS_TRAFFIC_ALL"

  template {
    service_account = google_service_account.runtime.email

    scaling {
      min_instance_count = var.min_instances
      max_instance_count = var.max_instances
    }

    dynamic "volumes" {
      for_each = var.enable_cloud_sql ? [1] : []
      content {
        name = "cloudsql"
        cloud_sql_instance {
          instances = [google_sql_database_instance.portfolio[0].connection_name]
        }
      }
    }

    containers {
      image = var.image_url

      ports {
        container_port = 8080
      }

      startup_probe {
        http_get {
          path = "/api/health"
          port = 8080
        }
        initial_delay_seconds = 2
        period_seconds        = 5
        failure_threshold     = 6
      }

      liveness_probe {
        http_get {
          path = "/api/health"
          port = 8080
        }
        period_seconds    = 30
        failure_threshold = 3
      }

      env {
        name  = "NODE_ENV"
        value = "production"
      }

      env {
        name  = "GITHUB_USERNAME"
        value = var.github_username
      }

      env {
        name  = "ALLOWED_ORIGIN"
        value = var.allowed_origin
      }

      env {
        name  = "DEPLOYMENT_HEALTH_URLS"
        value = var.deployment_health_urls
      }

      env {
        name  = "GUESTBOOK_MODERATION"
        value = "true"
      }

      env {
        name = "ADMIN_TOKEN"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.admin_token.secret_id
            version = "latest"
          }
        }
      }

      env {
        name = "DATABASE_URL"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.database_url.secret_id
            version = "latest"
          }
        }
      }

      dynamic "volume_mounts" {
        for_each = var.enable_cloud_sql ? [1] : []
        content {
          name       = "cloudsql"
          mount_path = "/cloudsql"
        }
      }

      resources {
        limits = {
          cpu    = "1"
          memory = "512Mi"
        }
      }
    }
  }

  depends_on = [
    google_secret_manager_secret_iam_member.runtime_admin_token,
    google_secret_manager_secret_iam_member.runtime_database_url,
  ]
}

resource "google_cloud_run_v2_service_iam_member" "public_invoker" {
  count    = var.allow_public_invoker ? 1 : 0
  name     = google_cloud_run_v2_service.portfolio.name
  location = var.region
  role     = "roles/run.invoker"
  member   = "allUsers"
}

output "service_url" {
  description = "Deployed Cloud Run HTTPS service URL"
  value       = google_cloud_run_v2_service.portfolio.uri
}

output "artifact_registry_url" {
  description = "Artifact Registry repository URL"
  value       = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.portfolio.repository_id}"
}

output "runtime_service_account" {
  description = "Least-privilege runtime service account email"
  value       = google_service_account.runtime.email
}

output "cloud_sql_connection_name" {
  description = "Cloud SQL connection name (if enabled)"
  value       = var.enable_cloud_sql ? google_sql_database_instance.portfolio[0].connection_name : ""
}
