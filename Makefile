# VITE_API_URL é lida do .env local (KEY=valor).
-include .env

REGISTRY     ?= ghcr.io
IMAGE        ?= $(REGISTRY)/aristidesneto/controle-financas-front
VERSION      ?= $(shell git rev-parse --short HEAD 2>/dev/null || echo dev)
GHCR_USER    ?= aristidesneto

.PHONY: run check-api-url build login push

run:
	yarn run dev

check-api-url:
	@test -n "$(VITE_API_URL)" || { echo "defina VITE_API_URL no .env" >&2; exit 1; }

# Tags: <VERSION> (commit curto) e latest.
build: check-api-url
	docker build --build-arg VITE_API_URL=$(VITE_API_URL) -t $(IMAGE):$(VERSION) -t $(IMAGE):latest .

# Autentica no GHCR com um token (PAT com write:packages) lido do stdin.
login:
	docker login $(REGISTRY) -u $(GHCR_USER)

push: build
	docker push $(IMAGE):$(VERSION)
	docker push $(IMAGE):latest
