.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara101 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara101 demo

grafico:
	./bin/ara101 grafico > assets/grafico.svg

serve:
	./bin/ara101 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara101 grafico > /tmp/ara101-grafico-check.svg
	diff assets/grafico.svg /tmp/ara101-grafico-check.svg
	./bin/ara101 demo > /dev/null
	./bin/ara101 analisar exemplo/problema.json > /dev/null

clean:
	rm -rf node_modules dist
