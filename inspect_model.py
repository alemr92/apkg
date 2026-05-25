import json
m = json.load(open("c:/dev/apkg/test-output/model.json"))
ents = m.get("entities", {})
print("ENTITY KEYS:", list(ents.keys()))
controllers = ents.get("controllers", [])
if controllers:
    print("CONTROLLER SAMPLE:", json.dumps(controllers[0], indent=2)[:1200])
services = ents.get("services", [])
if services:
    print("SERVICE SAMPLE:", json.dumps(services[0], indent=2)[:800])
meta = m.get("metadata", {})
print("METADATA:", json.dumps(meta, indent=2)[:600])
eps = m.get("endpoints", [])
if eps:
    print("ENDPOINT SAMPLE:", json.dumps(eps[0], indent=2)[:400])
rels = m.get("relations", {})
print("RELATION KEYS:", list(rels.keys()))
