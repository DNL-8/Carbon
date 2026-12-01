extends "res://scenes/arena/world_v7.gd"
const Skills = preload("res://scenes/arena/skill_tree_v8.gd")
var skill_tree = Skills.new()

func _attack_power() -> int:
	return super._attack_power() + int(skill_tree.bonus(active_character,"atk"))

func _defense() -> int:
	return super._defense() + int(skill_tree.bonus(active_character,"def"))

func _start_dodge() -> bool:
	if not super._start_dodge():
		return false
	dodge_cooldown = maxf(0.2,dodge_cooldown - skill_tree.bonus(active_character,"dodge"))
	return true

func get_skill_points() -> int:
	return skill_tree.points(active_character)

var tree_open := false
@onready var tree_panel: PanelContainer = $HUD/SkillTree
@onready var tree_content: Label = $HUD/SkillTree/Content

func _ready() -> void:
	skill_tree.load_data()
	super._ready()
	_bind(&"carbon_tree",[KEY_K])
	for i in range(4):
		_bind(StringName("carbon_skill_node_%d" % i),[KEY_6+i])
	print("CARBON_SKILL_WORLD_V8_READY")

func _physics_process(delta: float) -> void:
	if not transitioning and not inventory_open and Input.is_action_just_pressed(&"carbon_tree"):
		tree_open = not tree_open
		tree_panel.visible = tree_open
		player.velocity = Vector3.ZERO
	if tree_open:
		for i in range(4):
			if Input.is_action_just_pressed(StringName("carbon_skill_node_%d" % i)):
				_unlock_index(i)
		_refresh_tree()
		_update_hud()
		return
	super._physics_process(delta)
	skill_label.text = "T: interagir | K: talentos (%d pt)" % get_skill_points()

func _unlock_index(index: int) -> bool:
	if not tree_open or not saving_enabled or index < 0 or index > 3:
		return false
	var node: Dictionary = Skills.TREES[active_character][index]
	var ok: bool = skill_tree.unlock(active_character,node["id"])
	_refresh_tree()
	return ok

func _refresh_tree() -> void:
	var lines: Array[String] = ["TALENTOS  /  " + ("MURIM" if active_character=="Murim" else "CAÇADOR"),"Pontos disponíveis: %d" % get_skill_points(),"XP de classe: %d" % skill_tree.class_xp[active_character],""]
	for i in range(4):
		var node: Dictionary = Skills.TREES[active_character][i]
		var state := "Aprendido" if skill_tree.unlocked[active_character].has(node["id"]) else ("Disponível" if skill_tree.can_unlock(active_character,node["id"]) else "Bloqueado")
		var effect := "+%d ATQ" % node["atk"] if node["atk"] > 0 else ("+%d DEF" % node["def"] if node["def"] > 0 else "-0,4 s esquiva")
		lines.append("%d  %s" % [6+i,node["name"]])
		lines.append("     %s | %s" % [effect,state])
		if node["req"] != "":
			lines.append("     Requer: " + str(skill_tree.node_for(active_character,node["req"])["name"]))
		lines.append("")
	lines.append("6–9: aprender | K: fechar")
	if not skill_tree.valid:
		lines.append("Salvamento inválido.")
	tree_content.text = "\n".join(lines)

func _test_skills() -> Dictionary:
	var a = Skills.new()
	a.path = "user://carbon_skills_test_%d.cfg" % Time.get_ticks_usec()
	var prereq: bool = not a.unlock("Murim","heaven_palm")
	var root: bool = a.unlock("Murim","qi_fist")
	var duplicate: bool = not a.unlock("Murim","qi_fist")
	var insufficient: bool = not a.unlock("Murim","iron_body")
	var separate: bool = a.points("Cacador") == 1 and a.bonus("Cacador","atk")==0.0
	var earned: bool = a.grant("Murim",50) and a.points("Murim")==1
	var advanced: bool = a.unlock("Murim","heaven_palm")
	var b = Skills.new()
	b.path = a.path
	var loaded: bool = b.load_data() and b.bonus("Murim","atk")==15.0 and b.points("Murim")==0
	DirAccess.remove_absolute(ProjectSettings.globalize_path(a.path))
	return {"prerequisite":prereq,"unlock":root,"duplicate_blocked":duplicate,"insufficient_blocked":insufficient,"independent":separate,"earned":earned,"advanced":advanced,"persisted":loaded}

func _interact() -> bool:
	if player.position.distance_to(guide.position) <= 2.1:
		if quest_stage == 0:
			if saving_enabled and Quest.advance(0, 1):
				quest_stage = 1
				notice = "Lin: atravesse o portal e vença o Mestre."
			else:
				notice = "Não foi possível salvar a missão."
		elif quest_stage == 1:
			notice = "Lin: o Abismo espera por você."
		elif quest_stage == 2:
			if saving_enabled and Quest.advance(2, 3):
				quest_stage = 3
				notice = "Lin: você salvou nossa vila!"
			else:
				notice = "Não foi possível registrar a conclusão."
		elif quest_stage == 3:
			notice = "Lin: a vila agradece, viajante."
		else:
			notice = "Arquivo de missão inválido."
		notice_left = 5.0
		return true
	if player.position.distance_to(portal.position) <= 2.1:
		if quest_stage <= 0:
			notice = "Fale com Mestra Lin primeiro."
			notice_left = 3.0
			return false
		if not _save_progress():
			notice = "Salvamento falhou; portal bloqueado."
			notice_left = 3.0
			return false
		transitioning = true
		if get_tree().change_scene_to_file("res://scenes/arena/skill_dungeon_v8.tscn") != OK:
			transitioning = false
			notice = "Portal indisponível."
			return false
		return true
	return false

