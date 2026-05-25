import json
m = json.load(open("c:/dev/apkg/temp-pdf-output/analysis/model.json"))
ents = m.get("entities", {})
for k, v in ents.items():
    names = [x.get("name") for x in v[:3]]
    print(k, len(v), names)
eps = m.get("endpoints", [])
print("ENDPOINTS:", json.dumps(eps[:4], indent=2))
rels = m.get("relations", {})
print("CALLS:", json.dumps(rels.get("calls", []), indent=2))
print("DEPS:", json.dumps(rels.get("dependencies", []), indent=2))
# Look at one DTO for fields
dtos = ents.get("dtos", [])
if dtos:
    print("DTO FULL:", json.dumps(dtos[0], indent=2)[:1000])
