# Estrutura de Dados — UFPB
#   make            compila e roda todos os testes das estruturas
#   make sanitize   idem, com AddressSanitizer + UBSan (detecta vazamentos e acessos inválidos)
#   make spoj       compila as soluções do SPOJ
#   make professor  compila os códigos (C e Java) do material do professor
#   make clean

CC      ?= gcc
CFLAGS  ?= -std=c11 -Wall -Wextra -Wpedantic -O2
BUILD   := build

UNIDADES := $(sort $(wildcard estruturas/*/))
SPOJ     := $(sort $(wildcard exercicios/spoj/*/))
PROF_C   := $(sort $(wildcard material-do-professor/c/*/))
PROF_J   := $(sort $(wildcard material-do-professor/java/*/))

.PHONY: all test sanitize spoj professor clean

all: test

test:
	@mkdir -p $(BUILD)
	@echo "Rodando testes das estruturas..."
	@set -e; for d in $(UNIDADES); do \
		n=$$(basename $$d); \
		$(CC) $(CFLAGS) -I$$d $$d*.c -o $(BUILD)/$$n; \
		./$(BUILD)/$$n; \
	done
	@echo "Todos os testes passaram."

sanitize:
	@$(MAKE) --no-print-directory test CFLAGS="$(CFLAGS) -g -O1 -fsanitize=address,undefined -fno-omit-frame-pointer"

spoj:
	@mkdir -p $(BUILD)/spoj
	@set -e; for d in $(SPOJ); do \
		n=$$(basename $$d); \
		$(CC) -std=c11 -O2 -w $$d*.c -o $(BUILD)/spoj/$$n; \
		for e in $$d/entrada*.txt; do \
			[ -f "$$e" ] || continue; \
			s=$$(echo $$e | sed 's/entrada/saida/'); \
			./$(BUILD)/spoj/$$n < $$e | diff -q - $$s > /dev/null || { echo "  [FALHOU] $$n ($$e)"; exit 1; }; \
		done; \
		echo "  [ok] $$n"; \
	done

professor:
	@mkdir -p $(BUILD)/professor/java
	@set -e; for d in $(PROF_C); do \
		n=$$(basename $$d); \
		$(CC) -std=gnu99 -w $$d*.c -o $(BUILD)/professor/$$n && echo "  [ok] C/$$n"; \
	done
	@set -e; for d in $(PROF_J); do \
		javac -nowarn -d $(BUILD)/professor/java $$d*.java 2>/dev/null && echo "  [ok] Java/$$(basename $$d)"; \
	done

clean:
	rm -rf build
