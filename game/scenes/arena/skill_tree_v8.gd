extends RefCounted
const PATH := "user://carbon_skills_v8.cfg"
const CLASSES := ["Murim", "Cacador"]
const TREES := {
	"Murim": [
		{"id":"qi_fist","name":"Punho de Qi","req":"","atk":5,"def":0,"dodge":0.0},
		{"id":"iron_body","name":"Corpo de Ferro","req":"","atk":0,"def":2,"dodge":0.0},
		{"id":"heaven_palm","name":"Palma Celestial","req":"qi_fist","atk":10,"def":0,"dodge":0.0},
		{"id":"cloud_step","name":"Passo das Nuvens","req":"iron_body","atk":0,"def":0,"dodge":0.4}
	],
	"Cacador": [
		{"id":"arcane_focus","name":"Foco Arcano","req":"","atk":5,"def":0,"dodge":0.0},
		{"id":"mana_shield","name":"Escudo de Mana","req":"","atk":0,"def":2,"dodge":0.0},
		{"id":"astral_shot","name":"Disparo Astral","req":"arcane_focus","atk":10,"def":0,"dodge":0.0},
		{"id":"phantom_step","name":"Passo Fantasma","req":"mana_shield","atk":0,"def":0,"dodge":0.4}
	]
}
var path := PATH
var class_xp := {"Murim":0,"Cacador":0}
var unlocked := {"Murim":[],"Cacador":[]}
var valid := true

func points(character: String) -> int:
	return 1 + int(int(class_xp[character])/50.0) - unlocked[character].size()

func node_for(character: String, id: String) -> Dictionary:
	for node in TREES[character]:
		if node["id"] == id:
			return node
	return {}

func can_unlock(character: String, id: String) -> bool:
	if not valid or not CLASSES.has(character):
		return false
	var node := node_for(character,id)
	if node.is_empty() or unlocked[character].has(id) or points(character) <= 0:
		return false
	return node["req"] == "" or unlocked[character].has(node["req"])

func unlock(character: String, id: String) -> bool:
	if not can_unlock(character,id):
		return false
	unlocked[character].append(id)
	if not save_data():
		unlocked[character].erase(id)
		return false
	return true

func grant(character: String, amount: int) -> bool:
	if not valid or not CLASSES.has(character) or amount <= 0:
		return false
	class_xp[character] += amount
	if not save_data():
		class_xp[character] -= amount
		return false
	return true

func bonus(character: String, field: String) -> float:
	var total := 0.0
	for node in TREES[character]:
		if unlocked[character].has(node["id"]):
			total += float(node.get(field,0))
	return total

func save_data() -> bool:
	if not valid:
		return false
	var cfg := ConfigFile.new()
	cfg.set_value("skills","version",1)
	cfg.set_value("skills","class_xp",class_xp)
	cfg.set_value("skills","unlocked",unlocked)
	var temp := path + ".tmp"
	if cfg.save(temp) != OK:
		return false
	return DirAccess.rename_absolute(ProjectSettings.globalize_path(temp),ProjectSettings.globalize_path(path)) == OK

func load_data() -> bool:
	if not FileAccess.file_exists(path):
		return true
	var cfg := ConfigFile.new()
	if cfg.load(path) != OK or cfg.get_value("skills","version",0) != 1:
		valid = false
		return false
	var xp: Variant = cfg.get_value("skills","class_xp",{})
	var learned: Variant = cfg.get_value("skills","unlocked",{})
	if not xp is Dictionary or not learned is Dictionary:
		valid = false
		return false
	for character in CLASSES:
		var amount: Variant = xp.get(character,-1)
		var ids: Variant = learned.get(character,null)
		if not amount is int or amount < 0 or not ids is Array:
			valid = false
			return false
		var checked: Array = []
		for id in ids:
			if not id is String or checked.has(id):
				valid = false
				return false
			var node := node_for(character,id)
			if node.is_empty():
				valid = false
				return false
			checked.append(id)
		for id in checked:
			var req: String = node_for(character,id)["req"]
			if req != "" and not checked.has(req):
				valid = false
				return false
		if checked.size() > 1 + int(amount/50.0):
			valid = false
			return false
		class_xp[character] = amount
		unlocked[character] = checked
	return true
