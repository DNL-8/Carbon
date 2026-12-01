extends "res://scenes/arena/dungeon_animation_v6.gd"
const Quest = preload("res://scenes/arena/world_quest_v7.gd")
var quest_registered := false
var transitioning := false

func _ready() -> void:
	super._ready()
	_bind(&"carbon_return_village", [KEY_H])
	print("CARBON_WORLD_DUNGEON_V7_READY")

func _physics_process(delta: float) -> void:
	if transitioning:
		return
	super._physics_process(delta)
	if dungeon_complete and not quest_registered and saving_enabled:
		var stage := Quest.load_stage()
		if stage == 1 and save_status == "Salvo":
			quest_registered = Quest.advance(1, 2)
		elif stage == 2 or stage == 3:
			quest_registered = true
	if dungeon_complete:
		notice = "Vitória! H: retornar à vila."
		_update_hud()
	if Input.is_action_just_pressed(&"carbon_return_village") and not inventory_open:
		_return_village()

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
	if get_tree().change_scene_to_file(Quest.VILLAGE) != OK:
		transitioning = false
		return false
	return true
