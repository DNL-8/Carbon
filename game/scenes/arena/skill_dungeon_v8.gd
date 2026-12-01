extends "res://scenes/arena/world_dungeon_v7.gd"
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

func _ready() -> void:
	skill_tree.load_data()
	super._ready()
	print("CARBON_SKILL_DUNGEON_V8_READY")

func _award_loot() -> void:
	var amount := 25
	if wave == WAVES.size()-1 and not dungeon_reward:
		amount += 100
	super._award_loot()
	if saving_enabled and save_status == "Salvo":
		if not skill_tree.grant(active_character,amount):
			push_warning("Class XP save failed")

func _physics_process(delta: float) -> void:
	super._physics_process(delta)
	skill_label.text += " | %d pt" % get_skill_points()

func _return_village() -> bool:
	if not _save_progress():
		notice = "Falha ao salvar. Tente novamente."
		_update_hud()
		return false
	if dungeon_complete and Quest.load_stage() == 1:
		if not Quest.advance(1, 2):
			notice = "Falha ao registrar missão. Tente novamente."
			_update_hud()
			return false
	transitioning = true
	if get_tree().change_scene_to_file("res://scenes/arena/skill_world_v8.tscn") != OK:
		transitioning = false
		return false
	return true
