extends "res://scenes/arena/rpg_v3.gd"
## V4: socket-bound placeholder gear and class-specific skills.
const SOCKETS := {"weapon":"socket_arma_R","armor":"socket_peitoral","helmet":"socket_elmo","cape":"socket_cosmetico_capa"}
var gear_nodes: Dictionary = {}
var gear_signature := ""
var socket_bases: Dictionary = {}
var skill_cooldown := 0.0
var skill_uses := 0
var effect_left := 0.0
var effect: MeshInstance3D
@onready var skill_label: Label = $HUD/Panel/VBox/Skill
@onready var energy_caption: Label = $HUD/Panel/VBox/EnergyText

func _ready() -> void:
	_bind(&"carbon_skill", [KEY_5, KEY_G])
	super._ready()
	_sync_gear()
	print("CARBON_ARSENAL_V4_READY")

func _physics_process(delta: float) -> void:
	if not inventory_open and not dead:
		skill_cooldown = maxf(0.0, skill_cooldown - delta)
		if Input.is_action_just_pressed(&"carbon_skill"):
			_cast_skill()
	if effect_left > 0.0:
		effect_left -= delta
		if effect_left <= 0.0 and is_instance_valid(effect):
			effect.queue_free()
	super._physics_process(delta)
	_sync_gear()
	_update_skill_label()

func _update_skill_label() -> void:
	energy_caption.text = "QI" if active_character == "Murim" else "MANA"
	var skill_name := "Onda de Qi" if active_character == "Murim" else "Disparo Arcano"
	skill_label.text = "G / 5: %s | %s" % [skill_name, "Pronta" if skill_cooldown <= 0.0 else "%.1fs" % skill_cooldown]

func _find_socket(model: Node3D, prefix: String) -> Node3D:
	for n in model.find_children("*", "Node3D", true, false):
		if str(n.name) == prefix or str(n.name).begins_with(prefix + "_") or str(n.name).begins_with(prefix + "."):
			return n as Node3D
	return null

func _sync_gear() -> void:
	var signature := str(equipped)
	if signature == gear_signature:
		return
	gear_signature = signature
	for node in gear_nodes.values():
		if is_instance_valid(node):
			node.queue_free()
	gear_nodes.clear()
	for model in [murim, cacador]:
		for slot in SLOTS:
			var socket := _find_socket(model, SOCKETS[slot])
			if socket == null:
				push_warning("Missing equipment socket: " + str(model.name) + "/" + slot)
				continue
			var id: String = equipped.get(slot, "")
			if not ITEMS.has(id):
				continue
			var mount := Node3D.new()
			mount.name = "Gear_" + slot
			socket.add_child(mount)
			# Match model orientation in rest/initial pose while preserving bone-following attachment.
			var key := str(model.name) + "/" + str(slot)
			if not socket_bases.has(key):
				socket_bases[key] = socket.global_basis.inverse() * model.global_basis
			mount.basis = socket_bases[key]
			gear_nodes[str(model.name) + "/" + slot] = mount
			_build_gear(mount, slot, id)

func _material(color: Color, metallic: float = 0.0) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.metallic = metallic
	mat.roughness = 0.55
	return mat

func _part(parent: Node3D, mesh: Mesh, offset: Vector3, mat: Material) -> MeshInstance3D:
	var node := MeshInstance3D.new()
	node.mesh = mesh
	node.material_override = mat
	parent.add_child(node)
	node.position = offset
	return node

func _box(parent: Node3D, size: Vector3, offset: Vector3, mat: Material) -> MeshInstance3D:
	var mesh := BoxMesh.new()
	mesh.size = size
	return _part(parent, mesh, offset, mat)

func _build_gear(mount: Node3D, slot: String, id: String) -> void:
	var advanced := id.begins_with("iron") or id == "guardian_cape"
	var metal := _material(Color(0.56, 0.67, 0.78) if advanced else Color(0.36, 0.19, 0.09), 0.65 if advanced else 0.0)
	var trim := _material(Color(0.85, 0.65, 0.26), 0.45)
	var cloth := _material(Color(0.18, 0.27, 0.43) if advanced else Color(0.14, 0.19, 0.23))
	match slot:
		"weapon":
			_box(mount, Vector3(0.075, 0.62 if advanced else 0.49, 0.035), Vector3(0, -0.35, 0), metal)
			_box(mount, Vector3(0.21, 0.045, 0.065), Vector3(0, -0.05, 0), trim)
			_box(mount, Vector3(0.04, 0.15, 0.04), Vector3(0, 0.035, 0), cloth)
		"armor":
			_box(mount, Vector3(0.34, 0.24, 0.045), Vector3(0, 0, 0.035), metal if advanced else cloth)
			_box(mount, Vector3(0.10, 0.10, 0.055), Vector3(0, 0, 0.06), trim)
		"helmet":
			var ring := TorusMesh.new()
			ring.inner_radius = 0.105
			ring.outer_radius = 0.125
			_part(mount, ring, Vector3(0, -0.035, 0), metal if advanced else cloth)
			if advanced:
				var cap := SphereMesh.new()
				cap.radius = 0.118
				cap.height = 0.14
				_part(mount, cap, Vector3(0, 0.015, 0), metal)
		"cape":
			_box(mount, Vector3(0.39, 0.63, 0.025), Vector3(0, -0.32, -0.07), cloth)
			_box(mount, Vector3(0.39, 0.04, 0.035), Vector3(0, -0.02, -0.07), trim)

func _cast_skill() -> bool:
	if dead or inventory_open or attack_left > 0.0 or skill_cooldown > 0.0:
		return false
	var qi := active_character == "Murim"
	var cost := 30.0 if qi else 25.0
	var reach := 4.0 if qi else 6.5
	if energy < cost:
		notice = "Qi/Mana insuficiente."
		notice_left = 2.0
		return false
	energy -= cost
	skill_cooldown = 4.0 if qi else 5.0
	skill_uses += 1
	attack_left = 0.59
	_anim().play(&"attack", 0.05)
	_skill_effect(qi, reach)
	var damage := _attack_power() + (25 if qi else 35)
	if target_hp > 0 and player.position.distance_to(target.position) <= reach:
		target_hp = maxi(0, target_hp - damage)
		notice = "%s: -%d HP" % ["Onda de Qi" if qi else "Disparo Arcano", damage]
		if target_hp == 0:
			defeated += 1
			_award_loot()
			enemy_state = "Derrotado"
			target.visible = false
			respawn_left = 3.0
			notice = "Vitória! +25 XP, +10 ouro."
	else:
		notice = "Habilidade fora do alcance."
	notice_left = 2.0
	_update_hud()
	return true

func _skill_effect(qi: bool, reach: float) -> void:
	if is_instance_valid(effect):
		effect.queue_free()
	var mat := _material(Color(0.17, 0.92, 0.68) if qi else Color(0.35, 0.58, 1.0))
	mat.emission_enabled = true
	mat.emission = mat.albedo_color
	mat.emission_energy_multiplier = 1.8
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	if qi:
		var ring := TorusMesh.new()
		ring.inner_radius = reach - 0.08
		ring.outer_radius = reach
		effect = _part(self, ring, player.position + Vector3(0, 0.1, 0), mat)
	else:
		var start := player.position + Vector3(0, 1.0, 0)
		var offset := target.position + Vector3(0, 0.8, 0) - start
		var end := start + offset.limit_length(reach)
		var beam := CylinderMesh.new()
		beam.height = maxf(0.01, start.distance_to(end))
		beam.top_radius = 0.055
		beam.bottom_radius = 0.09
		effect = _part(self, beam, (start + end) * 0.5, mat)
		if offset.length_squared() > 0.0001:
			effect.quaternion = Quaternion(Vector3.UP, offset.normalized())
	effect_left = 0.45

func get_gear_count() -> int:
	return gear_nodes.size()
