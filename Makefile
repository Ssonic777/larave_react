.PHONY: help up stop restart status down

help: ## Вывести список всех доступных команд с описанием
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-15s\033[0m %s\n", $$1, $$2}'

up: ## Поднять докер-контейнеры в фоне
	docker compose up -d

stop: ## Остановить докер-контейнеры
	docker compose stop

down: ## Остановить и удалить докер-контейнеры
	docker compose down

restart: stop up ## Перезапустить контейнеры (stop + up)

status: ## Показать статус последних контейнеров
	docker compose ps
