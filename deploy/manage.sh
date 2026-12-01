#!/usr/bin/env bash
set -euo pipefail
repo_root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
deployment_environment=${1:-}
command_name=${2:-status}
case "$deployment_environment" in
  staging|production) ;;
  *) echo 'Usage: deploy/manage.sh staging|production validate|build|init|up|stop|status|logs|backup|games [arguments]' >&2; exit 2 ;;
esac
shift
if (($#)); then shift; fi
export SIDEKICK_ENV_FILE=${SIDEKICK_ENV_FILE:-"$repo_root/deploy/$deployment_environment.env"}
export COMPOSE_PROJECT_NAME="sidekick-$deployment_environment"
compose=(docker compose --env-file "$SIDEKICK_ENV_FILE" --project-name "$COMPOSE_PROJECT_NAME" --file "$repo_root/compose.yaml")
validate() {
  python3 "$repo_root/deploy/check_config.py" --environment "$deployment_environment" --env-file "$SIDEKICK_ENV_FILE"
}
case "$command_name" in
  validate) validate; "${compose[@]}" config --quiet ;;
  build) validate; "${compose[@]}" build api web ;;
  init)
    validate
    "${compose[@]}" run --rm --no-deps api python -m backend.accounts migrate
    "${compose[@]}" run --rm --no-deps api python -m backend.gap seed-catalog
    ;;
  up) validate; "${compose[@]}" up -d api worker web edge ;;
  stop) "${compose[@]}" stop ;;
  status) "${compose[@]}" ps ;;
  logs) "${compose[@]}" logs --tail=100 "$@" ;;
  backup)
    validate
    # Keep files and database consistent. Restore only the services that were running.
    running_services=$("${compose[@]}" ps --services --status running | awk '$0 == "api" || $0 == "worker"')
    restart_services() {
      if [[ -n "$running_services" ]]; then
        while IFS= read -r service; do "${compose[@]}" start "$service"; done <<< "$running_services"
      fi
    }
    trap restart_services EXIT
    "${compose[@]}" stop api worker
    "${compose[@]}" --profile tools run --rm --no-deps backup
    ;;
  games)
    validate
    "${compose[@]}" --profile tools build game-tools
    "${compose[@]}" --profile tools run --rm --no-deps game-tools python -m backend.games "$@"
    ;;
  *) echo "Unsupported command: $command_name" >&2; exit 2 ;;
esac
