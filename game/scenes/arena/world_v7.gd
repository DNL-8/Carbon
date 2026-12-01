extends "res://scenes/arena/dungeon_animation_v6.gd"
const Quest = preload("res://scenes/arena/world_quest_v7.gd")
var quest_stage := 0
var guide: Node3D
var portal: Node3D
var world_root: Node3D
var interaction_text := ""
var transitioning := false

func _ready() -> void:
	super._ready()
	_bind(&"carbon_interact", [KEY_T])
	target.visible = false
	target_hp = 0
	respawn_left = 0.0
	quest_stage = Quest.load_stage()
	_build_village()
	notice = "Fale com a Mestra da vila."
	notice_left = 4.0
	_update_dungeon_ui()
	print("CARBON_WORLD_V7_READY")

func _update_enemy(_delta: float) -> void:
	pass

func _attack() -> void:
	pass

func _cast_skill() -> bool:
	return false

func _physics_process(delta: float) -> void:
	if transitioning:
		return
	super._physics_process(delta)
	target_label.text = "VILA AURORA  |  ZONA SEGURA"
	skill_label.text = "T: interagir com NPC ou portal"
	if notice == "Espaço / clique: atacar | F: cultivar":
		notice = "Explore a vila e converse com Lin."
		info.text = notice
	if is_instance_valid(guide) and is_instance_valid(portal):
		var near_guide := player.position.distance_to(guide.position) <= 2.1
		var near_portal := player.position.distance_to(portal.position) <= 2.1
		interaction_text = "T: falar com Mestra Lin" if near_guide else ("T: entrar na masmorra" if near_portal else "Explore a vila")
		if Input.is_action_just_pressed(&"carbon_interact") and not inventory_open and dodge_left <= 0.0:
			_interact()
		_update_dungeon_ui()

func _update_dungeon_ui() -> void:
	var status := "Fale com Mestra Lin."
	match quest_stage:
		1: status = "Derrote o Mestre do Abismo."
		2: status = "Retorne à Mestra Lin."
		3: status = "Missão concluída."
		-1: status = "Arquivo de missão inválido."
	dungeon_label.text = "MISSÃO: SOMBRAS DO ABISMO\n" + status + "\n" + interaction_text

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
		if get_tree().change_scene_to_file(Quest.DUNGEON) != OK:
			transitioning = false
			notice = "Portal indisponível."
			return false
		return true
	return false

func _structure(pos: Vector3, size: Vector3, color: Color) -> StaticBody3D:
	var body := StaticBody3D.new()
	world_root.add_child(body)
	body.position = pos
	_box(body, size, Vector3.ZERO, _material(color))
	var collision := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = size
	collision.shape = shape
	body.add_child(collision)
	return body

func _label(parent: Node3D, value: String, y: float) -> void:
	var label := Label3D.new()
	label.text = value
	label.position.y = y
	label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	label.font_size = 38
	label.outline_size = 8
	parent.add_child(label)

func _build_village() -> void:
	world_root = Node3D.new()
	world_root.name = "Village"
	add_child(world_root)
	var grass := _material(Color(0.28,0.39,0.25))
	$Floor/Mesh.material_override = grass
	var path_mat := _material(Color(0.48,0.39,0.27))
	_box(world_root, Vector3(3.2,0.025,19.0), Vector3(0,0.015,0), path_mat)
	_box(world_root, Vector3(16.0,0.025,2.8), Vector3(0,0.02,-1.5), path_mat)
	for p in [Vector3(-6,1.1,-5),Vector3(6,1.1,-5),Vector3(-6,1.1,4),Vector3(6,1.1,4)]:
		var house := _structure(p,Vector3(3.0,2.2,2.8),Color(0.66,0.52,0.35))
		var roof := _box(house,Vector3(3.5,0.35,3.2),Vector3(0,1.2,0),_material(Color(0.35,0.18,0.15)))
		roof.rotation.y = 0.04
		var facing := -1.0 if p.x > 0 else 1.0
		_box(house,Vector3(0.06,1.3,0.8),Vector3(facing*1.52,-0.4,0),_material(Color(0.22,0.14,0.09)))
	for p in [Vector3(-8,0,-8),Vector3(8,0,-8),Vector3(-8,0,8),Vector3(8,0,8)]:
		_structure(p+Vector3(0,0.65,0),Vector3(0.35,1.3,0.35),Color(0.24,0.15,0.09))
		var canopy := SphereMesh.new()
		canopy.radius = 0.85
		canopy.height = 1.7
		_part(world_root,canopy,p+Vector3(0,1.8,0),_material(Color(0.13,0.31,0.16)))
	guide = Node3D.new()
	guide.name = "MestraLin"
	add_child(guide)
	guide.position = Vector3(-2.6,0,-1.6)
	var robe := CylinderMesh.new()
	robe.top_radius = 0.22
	robe.bottom_radius = 0.36
	robe.height = 1.35
	_part(guide,robe,Vector3(0,0.675,0),_material(Color(0.5,0.22,0.12)))
	var head := SphereMesh.new()
	head.radius = 0.17
	head.height = 0.34
	_part(guide,head,Vector3(0,1.51,0),_material(Color(0.75,0.57,0.43)))
	_label(guide,"Mestra Lin  [T]",1.95)
	portal = Node3D.new()
	portal.name = "PortalAbismo"
	add_child(portal)
	portal.position = Vector3(0,0,-7.3)
	var ring := TorusMesh.new()
	ring.inner_radius = 0.85
	ring.outer_radius = 1.1
	var glow := _material(Color(0.46,0.15,0.86))
	glow.emission_enabled = true
	glow.emission = Color(0.42,0.15,0.9)
	glow.emission_energy_multiplier = 1.5
	var hoop := _part(portal,ring,Vector3(0,1.15,0),glow)
	hoop.rotation.x = PI/2
	var disc := CylinderMesh.new()
	disc.top_radius = 0.8
	disc.bottom_radius = 0.8
	disc.height = 0.06
	var disk := _part(portal,disc,Vector3(0,1.15,0),_material(Color(0.19,0.08,0.35)))
	disk.rotation.x = PI/2
	_label(portal,"Portal do Abismo  [T]",2.6)

func _test_quest() -> Dictionary:
	var path := "user://carbon_world_test_%d.cfg" % Time.get_ticks_usec()
	var initial := Quest.load_stage(path) == 0
	var cannot_skip := not Quest.advance(0, 2, path)
	var accepted := Quest.advance(0, 1, path)
	var ready := Quest.advance(1, 2, path)
	var completed := Quest.advance(2, 3, path)
	var no_repeat := not Quest.advance(2, 3, path)
	var persisted := Quest.load_stage(path) == 3
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
	return {"initial":initial,"cannot_skip":cannot_skip,"accepted":accepted,"ready":ready,"completed":completed,"no_repeat":no_repeat,"persisted":persisted}
