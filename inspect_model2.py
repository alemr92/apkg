import json
m = json.load(open("c:/dev/apkg/temp-pdf-output/analysis/model.json"))
ents = m.get("entities", {})
controllers = ents.get("controllers", [])
if controllers:
    c = controllers[0]
    print("CONTROLLER ALL KEYS:", list(c.keys()))
    print("CONTROLLER FULL:", json.dumps(c, indent=2)[:2000])
services = ents.get("services", [])
if services:
    s = services[0]
    print("SERVICE ALL KEYS:", list(s.keys()))
    print("SERVICE FULL:", json.dumps(s, indent=2)[:1500])
repos = ents.get("repositories", [])
if repos:
    r = repos[0]
    print("REPO FULL:", json.dumps(r, indent=2)[:1200])
dtos = ents.get("dtos", [])
if dtos:
    d = dtos[0]
    print("DTO FULL:", json.dumps(d, indent=2)[:1200])
eps = m.get("endpoints", [])
if eps:
    print("ENDPOINT FULL:", json.dumps(eps[0], indent=2))
rels = m.get("relations", {})
calls = rels.get("calls", [])
if calls:
    print("CALLS SAMPLE:", json.dumps(calls[:3], indent=2))
deps = rels.get("dependencies", [])
if deps:
    print("DEPS SAMPLE:", json.dumps(deps[:3], indent=2))
