!INC Local Scripts.EAConstants-JScript

/*
 Proyecto 25 - Diagrama de clases (estilo simple: NOMBRE EN MAYUSCULAS, +atributo: Tipo)
 Fuente: base de datos REAL del sistema (PostgreSQL 16, migraciones Flyway V1 a V9). 47 clases.

 ESTILO (igual a la imagen de ejemplo)
  - Clases sin estereotipo, con el nombre de la tabla en mayusculas: USUARIO, ROL, ROL_PERMISO...
  - Solo atributos con su tipo: +id_usuario: Integer {id}, +nombre_usuario: String, +id_rol: Integer
    (se muestran todas las columnas, tambien las claves foraneas, como en el ejemplo).
  - Relaciones con un verbo (+asigna, +registra, +genera...) y multiplicidades (1, 0..1, 0..*).
  - ROL_PERMISO como clase de asociacion (linea punteada sobre la relacion ROL - PERMISO).
  - Composicion (rombo negro), agregacion (rombo blanco) y herencia (triangulo) donde corresponde.
  - EMBEDDING_DOCUMENTO no tiene claves foraneas: se une con dependencias punteadas "indexa".
    Con USAR_COMPOSICION = false todo (salvo la herencia) se dibuja como asociacion simple.

 USO
  1. En EA: Specialize > Scripting. En el grupo "Project Browser" crear un script JScript nuevo,
     pegar este contenido y guardar.
  2. Crear un paquete VACIO (por ejemplo "Diagrama de Clases Simple") y seleccionarlo.
  3. Clic derecho sobre el paquete > Scripts > (este script).

 QUE GENERA
  - "Diagrama de clases": las 47 clases con sus atributos, agrupadas por modulo.
  - Con UN_DIAGRAMA_POR_MODULO = true, ademas "Diagrama de clases - 1 Seguridad" ... "7 Servicios IA".
*/

var USAR_COMPOSICION = true;
var UN_DIAGRAMA_POR_MODULO = true;
var NOMBRE = "Diagrama de clases";

// [tabla, modulo, "columna:TIPO_SQL:PK,FK:N(nullable)|..."]
var specs = [
    ["persona", "Seguridad", "id_persona:INTEGER:PK:|ci:VARCHAR(20)::|nombres:VARCHAR(100)::|apellidos:VARCHAR(100)::|correo:VARCHAR(150)::N|telefono:VARCHAR(20)::N"],
    ["personal_administrativo", "Seguridad", "id_persona:INTEGER:PK,FK:|cargo:VARCHAR(100)::|area:VARCHAR(100)::N|fecha_designacion:DATE::N|resolucion_designacion:VARCHAR(100)::N"],
    ["estudiante", "Seguridad", "id_persona:INTEGER:PK,FK:|registro:VARCHAR(20)::|plan:VARCHAR(20)::|estado:VARCHAR(20)::"],
    ["docente", "Seguridad", "id_persona:INTEGER:PK,FK:|codigo_docente:VARCHAR(20)::|categoria:VARCHAR(30)::N|dedicacion:VARCHAR(30)::N|especialidad:VARCHAR(100)::N"],
    ["rol", "Seguridad", "id_rol:INTEGER:PK:|nombre:VARCHAR(50)::|descripcion:VARCHAR(200)::N"],
    ["permiso", "Seguridad", "id_permiso:INTEGER:PK:|codigo:VARCHAR(80)::|modulo:VARCHAR(80)::|descripcion:VARCHAR(200)::N"],
    ["rol_permiso", "Seguridad", "id_rol:INTEGER:PK,FK:|id_permiso:INTEGER:PK,FK:"],
    ["usuario", "Seguridad", "id_usuario:INTEGER:PK:|id_persona:INTEGER:FK:|id_rol:INTEGER:FK:|nombre_usuario:VARCHAR(50)::|contrasena_hash:VARCHAR(100)::|estado:VARCHAR(20)::|intentos_fallidos:INTEGER::|ultimo_acceso:TIMESTAMP::N|fecha_creacion:TIMESTAMP::"],
    ["bitacora_auditoria", "Seguridad", "id_evento:BIGINT:PK:|id_usuario:INTEGER:FK:N|accion:VARCHAR(80)::|entidad:VARCHAR(80)::|id_entidad:VARCHAR(50)::N|fecha_hora:TIMESTAMP::|direccion_ip:VARCHAR(45)::N|detalle:TEXT::N"],
    ["transferencia_autoridad", "Seguridad", "id_transferencia:INTEGER:PK:|id_usuario_origen:INTEGER:FK:|id_usuario_destino:INTEGER:FK:|motivo:VARCHAR(300)::|resolucion:VARCHAR(100)::N|fecha_inicio:DATE::|fecha_fin:DATE::N|estado:VARCHAR(20)::|id_archivo_respaldo:INTEGER:FK:N"],
    ["tipo_tramite", "Tramites", "id_tipo_tramite:INTEGER:PK:|nombre:VARCHAR(100)::|descripcion:VARCHAR(300)::N|plazo_referencia_dias:INTEGER::|requiere_dictamen:BOOLEAN::|activo:BOOLEAN::"],
    ["requisito_tipo_tramite", "Tramites", "id_requisito:INTEGER:PK:|id_tipo_tramite:INTEGER:FK:|descripcion:VARCHAR(200)::|obligatorio:BOOLEAN::"],
    ["estado_tramite", "Tramites", "id_estado:INTEGER:PK:|nombre:VARCHAR(30)::|es_final:BOOLEAN::"],
    ["transicion_estado", "Tramites", "id_transicion:INTEGER:PK:|id_estado_origen:INTEGER:FK:|id_estado_destino:INTEGER:FK:|evento:VARCHAR(50)::|guarda:VARCHAR(200)::N"],
    ["tramite", "Tramites", "id_tramite:INTEGER:PK:|numero:VARCHAR(30)::|id_tipo_tramite:INTEGER:FK:|id_estudiante:INTEGER:FK:|id_expediente:INTEGER:FK:N|id_usuario_registro:INTEGER:FK:|fecha_recepcion:TIMESTAMP::|fecha_limite:DATE::|fecha_cierre:TIMESTAMP::N|estado_actual:VARCHAR(30):FK:|prioridad:VARCHAR(10)::|observaciones:TEXT::N"],
    ["historial_estado", "Tramites", "id_historial:INTEGER:PK:|id_tramite:INTEGER:FK:|id_transicion:INTEGER:FK:N|estado_origen:VARCHAR(30):FK:N|estado_destino:VARCHAR(30):FK:|evento:VARCHAR(50)::|id_usuario:INTEGER:FK:|fecha_hora:TIMESTAMP::|observacion:TEXT::N"],
    ["documento_tramite", "Tramites", "id_documento:INTEGER:PK:|id_tramite:INTEGER:FK:|id_requisito:INTEGER:FK:N|id_archivo:INTEGER:FK:N|es_requisito:BOOLEAN::|presentado:BOOLEAN::|verificado:BOOLEAN::|observacion:VARCHAR(300)::N"],
    ["dictamen", "Tramites", "id_dictamen:INTEGER:PK:|id_tramite:INTEGER:FK:|fecha:DATE::|resultado:VARCHAR(20)::|fundamento:TEXT::"],
    ["correspondencia", "Correspondencia", "id_correspondencia:INTEGER:PK:|codigo:VARCHAR(30)::|tipo:VARCHAR(20)::|asunto:VARCHAR(300)::|descripcion:TEXT::N|fecha_documento:DATE::|fecha_registro:TIMESTAMP::|id_destinatario:INTEGER:FK:|estado:VARCHAR(20)::|autorizado:BOOLEAN::|id_usuario_registro:INTEGER:FK:"],
    ["destinatario", "Correspondencia", "id_destinatario:INTEGER:PK:|nombre:VARCHAR(150)::|cargo:VARCHAR(100)::N|unidad:VARCHAR(150)::|institucion:VARCHAR(150)::|correo:VARCHAR(150)::N|activo:BOOLEAN::"],
    ["seguimiento_correspondencia", "Correspondencia", "id_seguimiento:INTEGER:PK:|id_correspondencia:INTEGER:FK:|fecha:TIMESTAMP::|estado:VARCHAR(20)::|observacion:TEXT::N"],
    ["vinculo_correspondencia", "Correspondencia", "id_vinculo:INTEGER:PK:|id_correspondencia:INTEGER:FK:|id_vinculado:INTEGER:FK:|tipo:VARCHAR(20)::|id_usuario:INTEGER:FK:|fecha:TIMESTAMP::"],
    ["expediente", "Correspondencia", "id_expediente:INTEGER:PK:|codigo:VARCHAR(30)::|id_estudiante:INTEGER:FK:N|titulo:VARCHAR(200)::|descripcion:TEXT::N|estado:VARCHAR(20)::|fecha_apertura:DATE::"],
    ["archivo_adjunto", "Correspondencia", "id_archivo:INTEGER:PK:|nombre_archivo:VARCHAR(255)::|tipo_mime:VARCHAR(100)::|tamano_bytes:BIGINT::|hash_sha256:CHAR(64)::|ruta:VARCHAR(500)::|fecha_carga:TIMESTAMP::|id_usuario_carga:INTEGER:FK:|id_correspondencia:INTEGER:FK:N|id_expediente:INTEGER:FK:N|descripcion:VARCHAR(300)::N"],
    ["plantilla_documento", "RPA", "id_plantilla:INTEGER:PK:|nombre:VARCHAR(150)::|tipo:VARCHAR(50)::|version:VARCHAR(20)::|contenido_html:TEXT::|vigente:BOOLEAN::"],
    ["periodo_academico", "Academica", "id_periodo:INTEGER:PK:|gestion:INTEGER::|semestre:INTEGER::|fecha_inicio:DATE::|fecha_fin:DATE::|fecha_cierre_inscripcion:DATE::N|estado:VARCHAR(20)::"],
    ["materia", "Academica", "id_materia:INTEGER:PK:|sigla:VARCHAR(15)::|nombre:VARCHAR(150)::|plan:VARCHAR(20)::|nivel:INTEGER::|horas:INTEGER::"],
    ["grupo", "Academica", "id_grupo:INTEGER:PK:|id_materia:INTEGER:FK:|id_periodo:INTEGER:FK:|codigo:VARCHAR(10)::|cupo:INTEGER::|inscritos:INTEGER::|turno:VARCHAR(10)::|horario:VARCHAR(100)::N|aula:VARCHAR(30)::N"],
    ["asignacion_docente", "Academica", "id_asignacion:INTEGER:PK:|id_docente:INTEGER:FK:|id_grupo:INTEGER:FK:|tipo:VARCHAR(20)::|horas_asignadas:INTEGER::|fecha_inicio:DATE::|fecha_fin:DATE::N|observacion:VARCHAR(300)::N"],
    ["inscripcion", "Academica", "id_inscripcion:INTEGER:PK:|id_estudiante:INTEGER:FK:|id_grupo:INTEGER:FK:|fecha_inscripcion:DATE::|estado:VARCHAR(20)::|es_caso_especial:BOOLEAN::"],
    ["registro_migracion", "Academica", "id_migracion:INTEGER:PK:|id_estudiante:INTEGER:FK:|plan_origen:VARCHAR(20)::|plan_destino:VARCHAR(20)::|fecha:DATE::|observacion:TEXT::N"],
    ["titulado", "Titulacion_POA", "id_titulado:INTEGER:PK:|id_estudiante:INTEGER:FK:|id_trabajo:INTEGER:FK:N|gestion:INTEGER::|modalidad:VARCHAR(30)::|fecha_defensa:DATE::N|nro_diploma:VARCHAR(30)::N"],
    ["trabajo_grado", "Titulacion_POA", "id_trabajo:INTEGER:PK:|id_estudiante:INTEGER:FK:|titulo:VARCHAR(300)::|tutor:VARCHAR(150)::N|gestion:INTEGER::|palabras_clave:VARCHAR(300)::N|id_archivo:INTEGER:FK:N"],
    ["poa", "Titulacion_POA", "id_poa:INTEGER:PK:|gestion:INTEGER::|objetivo:TEXT::|estado:VARCHAR(20)::"],
    ["actividad_poa", "Titulacion_POA", "id_actividad:INTEGER:PK:|id_poa:INTEGER:FK:|descripcion:VARCHAR(300)::|meta:VARCHAR(200)::|responsable:VARCHAR(150)::N|fecha_inicio:DATE::|fecha_fin:DATE::|avance:NUMERIC(5,2)::|estado:VARCHAR(20)::"],
    ["seguimiento_actividad", "Titulacion_POA", "id_seguimiento:INTEGER:PK:|id_actividad:INTEGER:FK:|fecha:DATE::|avance:NUMERIC(5,2)::|observacion:TEXT::N|evidencia:VARCHAR(500)::N|id_evento:INTEGER:FK:N"],
    ["evento", "Titulacion_POA", "id_evento:INTEGER:PK:|nombre:VARCHAR(150)::|tipo:VARCHAR(50)::|fecha:DATE::|responsable:VARCHAR(150)::N|id_actividad:INTEGER:FK:N"],
    ["proceso_rpa", "RPA", "id_proceso:INTEGER:PK:|nombre:VARCHAR(150)::|descripcion:TEXT::N|version:VARCHAR(20)::|tipo_proceso:VARCHAR(50)::|estado:VARCHAR(20)::|tiempo_max_segundos:INTEGER::|tiempo_manual_minutos:INTEGER::"],
    ["ejecucion_rpa", "RPA", "id_ejecucion:INTEGER:PK:|id_proceso:INTEGER:FK:|id_usuario:INTEGER:FK:|id_usuario_revisor:INTEGER:FK:|id_ejecucion_origen:INTEGER:FK:N|periodo_desde:DATE::|periodo_hasta:DATE::|tipo_correspondencia:VARCHAR(20)::|estado:VARCHAR(20)::|fecha_inicio:TIMESTAMP::|fecha_fin:TIMESTAMP::N|duracion_ms:BIGINT::N|registros_procesados:INTEGER::|registros_validos:INTEGER::|errores_detectados:INTEGER::|log_pasos:JSONB::N|mensaje_error:TEXT::N"],
    ["informe_mensual", "RPA", "id_informe:INTEGER:PK:|id_ejecucion:INTEGER:FK:|id_plantilla:INTEGER:FK:|periodo_desde:DATE::|periodo_hasta:DATE::|total_recibidos:INTEGER::|total_emitidos:INTEGER::|ruta_pdf:VARCHAR(500)::|hash_sha256:CHAR(64)::N|fecha_generacion:TIMESTAMP::|estado_revision:VARCHAR(30)::|observaciones_revision:TEXT::N|fecha_revision:TIMESTAMP::N"],
    ["detalle_informe", "RPA", "id_detalle:INTEGER:PK:|id_informe:INTEGER:FK:|categoria:VARCHAR(20)::|clave:VARCHAR(150)::|cantidad:INTEGER::"],
    ["notificacion_correo", "RPA", "id_notificacion:INTEGER:PK:|id_informe:INTEGER:FK:|destinatarios:VARCHAR(1000)::|asunto:VARCHAR(300)::|cuerpo:TEXT::|estado:VARCHAR(20)::|id_usuario_autoriza:INTEGER:FK:N|fecha_autorizacion:TIMESTAMP::N|fecha_envio:TIMESTAMP::N|mensaje_error:TEXT::N"],
    ["incidencia_rpa", "RPA", "id_incidencia:INTEGER:PK:|id_ejecucion:INTEGER:FK:|tipo:VARCHAR(50)::|descripcion:TEXT::N|estado:VARCHAR(30)::|id_reejecucion:INTEGER:FK:N|fecha_registro:TIMESTAMP::"],
    ["extraccion_ocr", "Servicios_IA", "id_extraccion:INTEGER:PK:|id_archivo:INTEGER:FK:|texto_extraido:TEXT::|confianza:NUMERIC(5,2)::|validado:BOOLEAN::|id_usuario_validacion:INTEGER:FK:N|fecha_validacion:TIMESTAMP::N"],
    ["embedding_documento", "Servicios_IA", "clave:VARCHAR(50):PK:|hash_texto:VARCHAR(64)::|motor:VARCHAR(120)::|embedding:VECTOR(384)::|fecha_actualizacion:TIMESTAMP::"],
    ["alerta", "Servicios_IA", "id_alerta:INTEGER:PK:|id_tramite:INTEGER:FK:|origen:VARCHAR(20)::|nivel:VARCHAR(20)::|probabilidad:NUMERIC(5,2)::N|motivo:VARCHAR(200)::|estado:VARCHAR(20)::|fecha_generacion:TIMESTAMP::|id_usuario_atencion:INTEGER:FK:N|fecha_atencion:TIMESTAMP::N"],
    ["modelo_prediccion", "Servicios_IA", "id_modelo:INTEGER:PK:|version:INTEGER::|algoritmo:VARCHAR(50)::|fecha_entrenamiento:TIMESTAMP::|ejemplos:INTEGER::|demorados:INTEGER::|exactitud:NUMERIC(4,3)::N|hash_sha256:VARCHAR(64)::N|id_usuario:INTEGER:FK:N|vigente:BOOLEAN::"]
];

// [clase padre / todo / supertipo, clase hija / parte / subtipo, verbo, mult. padre, mult. hija, tipo]
// Se lee: PADRE verbo HIJA. Ej.: ROL asigna USUARIO (1 rol, 0..* usuarios).
var rels = [
    ["rol", "usuario", "asigna", "1", "0..*", "Asociacion"],
    ["persona", "usuario", "tiene", "1", "0..1", "Asociacion"],
    ["rol", "permiso", "otorga", "0..*", "0..*", "ClaseAsociacion", "rol_permiso"],
    ["persona", "estudiante", "", "1", "0..1", "Herencia"],
    ["persona", "docente", "", "1", "0..1", "Herencia"],
    ["persona", "personal_administrativo", "", "1", "0..1", "Herencia"],
    ["usuario", "bitacora_auditoria", "registra", "0..1", "0..*", "Asociacion"],
    ["usuario", "transferencia_autoridad", "delega", "1", "0..*", "Asociacion"],
    ["usuario", "transferencia_autoridad", "recibe", "1", "0..*", "Asociacion"],
    ["archivo_adjunto", "transferencia_autoridad", "respalda", "0..1", "0..*", "Asociacion"],

    ["tipo_tramite", "requisito_tipo_tramite", "exige", "1", "0..*", "Composicion"],
    ["tipo_tramite", "tramite", "tipifica", "1", "0..*", "Asociacion"],
    ["estudiante", "tramite", "solicita", "1", "0..*", "Asociacion"],
    ["expediente", "tramite", "agrupa", "0..1", "0..*", "Agregacion"],
    ["usuario", "tramite", "registra", "1", "0..*", "Asociacion"],
    ["estado_tramite", "tramite", "clasifica", "1", "0..*", "Asociacion"],
    ["tramite", "documento_tramite", "incluye", "1", "0..*", "Composicion"],
    ["requisito_tipo_tramite", "documento_tramite", "cumple", "0..1", "0..*", "Asociacion"],
    ["archivo_adjunto", "documento_tramite", "respalda", "0..1", "0..*", "Asociacion"],
    ["tramite", "dictamen", "tiene", "1", "0..1", "Composicion"],
    ["tramite", "historial_estado", "registra", "1", "0..*", "Composicion"],
    ["transicion_estado", "historial_estado", "aplica", "0..1", "0..*", "Asociacion"],
    ["estado_tramite", "historial_estado", "origen", "0..1", "0..*", "Asociacion"],
    ["estado_tramite", "historial_estado", "destino", "1", "0..*", "Asociacion"],
    ["usuario", "historial_estado", "cambia", "1", "0..*", "Asociacion"],
    ["estado_tramite", "transicion_estado", "sale_de", "1", "0..*", "Asociacion"],
    ["estado_tramite", "transicion_estado", "llega_a", "1", "0..*", "Asociacion"],

    ["destinatario", "correspondencia", "recibe", "1", "0..*", "Asociacion"],
    ["usuario", "correspondencia", "registra", "1", "0..*", "Asociacion"],
    ["correspondencia", "seguimiento_correspondencia", "registra", "1", "0..*", "Composicion"],
    ["correspondencia", "vinculo_correspondencia", "vincula", "1", "0..*", "Asociacion"],
    ["correspondencia", "vinculo_correspondencia", "es_vinculado", "1", "0..*", "Asociacion"],
    ["usuario", "vinculo_correspondencia", "crea", "1", "0..*", "Asociacion"],
    ["correspondencia", "archivo_adjunto", "adjunta", "0..1", "0..*", "Asociacion"],
    ["expediente", "archivo_adjunto", "agrupa", "0..1", "0..*", "Agregacion"],
    ["usuario", "archivo_adjunto", "carga", "1", "0..*", "Asociacion"],
    ["estudiante", "expediente", "posee", "0..1", "0..*", "Asociacion"],

    ["periodo_academico", "grupo", "agrupa", "1", "0..*", "Agregacion"],
    ["materia", "grupo", "ofrece", "1", "0..*", "Asociacion"],
    ["grupo", "inscripcion", "recibe", "1", "0..*", "Asociacion"],
    ["estudiante", "inscripcion", "realiza", "1", "0..*", "Asociacion"],
    ["grupo", "asignacion_docente", "tiene", "1", "0..*", "Asociacion"],
    ["docente", "asignacion_docente", "dicta", "1", "0..*", "Asociacion"],
    ["estudiante", "registro_migracion", "solicita", "1", "0..*", "Asociacion"],

    ["poa", "actividad_poa", "contiene", "1", "0..*", "Composicion"],
    ["actividad_poa", "seguimiento_actividad", "registra", "1", "0..*", "Composicion"],
    ["actividad_poa", "evento", "incluye", "0..1", "0..*", "Asociacion"],
    ["evento", "seguimiento_actividad", "evidencia", "0..1", "0..*", "Asociacion"],
    ["estudiante", "trabajo_grado", "elabora", "1", "0..*", "Asociacion"],
    ["archivo_adjunto", "trabajo_grado", "contiene", "0..1", "0..*", "Asociacion"],
    ["estudiante", "titulado", "obtiene", "1", "0..1", "Asociacion"],
    ["trabajo_grado", "titulado", "sustenta", "0..1", "0..*", "Asociacion"],

    ["proceso_rpa", "ejecucion_rpa", "ejecuta", "1", "0..*", "Asociacion"],
    ["usuario", "ejecucion_rpa", "inicia", "1", "0..*", "Asociacion"],
    ["usuario", "ejecucion_rpa", "revisa", "1", "0..*", "Asociacion"],
    ["ejecucion_rpa", "ejecucion_rpa", "reejecuta", "0..1", "0..1", "Asociacion"],
    ["ejecucion_rpa", "informe_mensual", "genera", "1", "0..1", "Composicion"],
    ["ejecucion_rpa", "incidencia_rpa", "reporta", "1", "0..*", "Composicion"],
    ["ejecucion_rpa", "incidencia_rpa", "resuelve", "0..1", "0..*", "Asociacion"],
    ["plantilla_documento", "informe_mensual", "formatea", "1", "0..*", "Asociacion"],
    ["informe_mensual", "detalle_informe", "contiene", "1", "0..*", "Composicion"],
    ["informe_mensual", "notificacion_correo", "notifica", "1", "0..1", "Composicion"],
    ["usuario", "notificacion_correo", "autoriza", "0..1", "0..*", "Asociacion"],

    ["archivo_adjunto", "extraccion_ocr", "origina", "1", "0..1", "Composicion"],
    ["usuario", "extraccion_ocr", "valida", "0..1", "0..*", "Asociacion"],
    ["tramite", "alerta", "genera", "1", "0..*", "Asociacion"],
    ["usuario", "alerta", "atiende", "0..1", "0..*", "Asociacion"],
    ["usuario", "modelo_prediccion", "entrena", "0..1", "0..*", "Asociacion"],

    // EMBEDDING_DOCUMENTO no tiene claves foraneas: su clave es CORR-n, TRAM-n, DOC-n o TRAB-n
    // (el vector de busqueda semantica de una correspondencia, tramite, archivo o trabajo de grado).
    // Por eso se dibuja como dependencia (linea punteada) y no como asociacion.
    ["correspondencia", "embedding_documento", "indexa", "", "", "Dependencia"],
    ["tramite", "embedding_documento", "indexa", "", "", "Dependencia"],
    ["archivo_adjunto", "embedding_documento", "indexa", "", "", "Dependencia"],
    ["trabajo_grado", "embedding_documento", "indexa", "", "", "Dependencia"]
];

// Distribucion de cada modulo en columnas (de izquierda a derecha, de arriba abajo).
// "externas": columnas con clases de otros modulos que se agregan solo en el diagrama del modulo.
var MODULOS = [
  { titulo: "1 Seguridad", columnas: [
      ["persona", "personal_administrativo", "estudiante", "docente"],
      ["usuario", "bitacora_auditoria", "transferencia_autoridad"],
      ["rol", "rol_permiso", "permiso"]], externas: [] },
  { titulo: "2 Tramites", columnas: [
      ["tipo_tramite", "requisito_tipo_tramite", "documento_tramite"],
      ["tramite", "dictamen"],
      ["historial_estado"],
      ["estado_tramite", "transicion_estado"]], externas: [["estudiante", "expediente"]] },
  { titulo: "3 Correspondencia", columnas: [
      ["destinatario", "expediente"],
      ["correspondencia", "seguimiento_correspondencia"],
      ["vinculo_correspondencia", "archivo_adjunto"]], externas: [] },
  { titulo: "4 Academica", columnas: [
      ["periodo_academico", "materia"],
      ["grupo", "inscripcion"],
      ["asignacion_docente", "registro_migracion"]], externas: [["estudiante", "docente"]] },
  { titulo: "5 Titulacion y POA", columnas: [
      ["poa", "actividad_poa"],
      ["evento", "seguimiento_actividad"],
      ["trabajo_grado", "titulado"]], externas: [["estudiante"]] },
  { titulo: "6 RPA", columnas: [
      ["proceso_rpa", "incidencia_rpa"],
      ["ejecucion_rpa"],
      ["informe_mensual", "detalle_informe"],
      ["plantilla_documento", "notificacion_correo"]], externas: [["usuario"]] },
  { titulo: "7 Servicios IA", columnas: [
      ["extraccion_ocr", "embedding_documento"],
      ["alerta", "modelo_prediccion"]],
      externas: [["archivo_adjunto", "tramite"], ["usuario", "correspondencia", "trabajo_grado"]] }
];

var SEP_X = 90, SEP_Y = 60, SEP_BLOQUE = 160, ANCHO_MAX_FILA = 3400;

function tipoSimple(t) {
  var u = t.toUpperCase();
  if (u == "INTEGER" || u == "SMALLINT") return "Integer";
  if (u == "BIGINT") return "Long";
  if (u == "BOOLEAN") return "Boolean";
  if (u == "DATE") return "Date";
  if (u == "TIMESTAMP") return "DateTime";
  if (u == "TIME") return "Time";
  if (u.indexOf("NUMERIC") == 0) return "Decimal";
  if (u.indexOf("VECTOR") == 0) return "Float[]";
  return "String";   // VARCHAR, CHAR, TEXT, JSONB
}

function buscarDiagrama(pkg, nombre) {
  for (var d = 0; d < pkg.Diagrams.Count; d++) if (pkg.Diagrams.GetAt(d).Name == nombre) return true;
  return false;
}

function colocar(diagrama, elemento, left, top, ancho, alto) {
  var o = diagrama.DiagramObjects.AddNew("l=" + left + ";r=" + (left + ancho) + ";t=" + top + ";b=" + (top + alto) + ";", "");
  o.ElementID = elemento.ElementID;
  o.Update();
}

// Dibuja un bloque de columnas a partir de (x, y). Devuelve {ancho, alto} del bloque.
function dibujarBloque(diagrama, columnas, x, y, clases, ancho, alto) {
  var maxAlto = 0, cx = x;
  for (var c = 0; c < columnas.length; c++) {
    if (columnas[c].length == 0) continue;
    var w = 0, cy = y;
    for (var k = 0; k < columnas[c].length; k++) w = Math.max(w, ancho[columnas[c][k]]);
    for (var k2 = 0; k2 < columnas[c].length; k2++) {
      var t = columnas[c][k2];
      colocar(diagrama, clases[t], cx, cy, w, alto[t]);
      cy += alto[t] + SEP_Y;
    }
    maxAlto = Math.max(maxAlto, cy - y);
    cx += w + SEP_X;
  }
  return { ancho: cx - x, alto: maxAlto };
}

function main() {
  var pkg = Repository.GetTreeSelectedPackage();
  if (pkg == null) { Session.Prompt("Selecciona en el Project Browser el paquete donde crear el diagrama.", promptOK); return; }
  if (buscarDiagrama(pkg, NOMBRE)) {
    Session.Prompt("Ya existe '" + NOMBRE + "' en este paquete. Usa un paquete vacio para regenerar.", promptOK);
    return;
  }

  // 1. Clases con sus atributos (+columna: Tipo, la PK marcada {id})
  var clases = {}, ancho = {}, alto = {};
  for (var i = 0; i < specs.length; i++) {
    var tabla = specs[i][0], cols = specs[i][2].split("|");
    var el = pkg.Elements.AddNew(tabla.toUpperCase(), "Class");
    el.Notes = "Tabla PostgreSQL " + tabla + " (modulo " + specs[i][1] + ").";
    el.Update();
    var largo = tabla.length + 4;
    for (var j = 0; j < cols.length; j++) {
      var c = cols[j].split(":"), tipo = tipoSimple(c[1]);
      var att = el.Attributes.AddNew(c[0], tipo);
      att.Visibility = "Public";
      att.Pos = j;
      if (c[2].indexOf("PK") >= 0) att.IsID = true;
      att.Update();
      largo = Math.max(largo, c[0].length + tipo.length + (c[2].indexOf("PK") >= 0 ? 8 : 3));
    }
    el.Attributes.Refresh();
    clases[tabla] = el;
    ancho[tabla] = Math.max(170, Math.round(largo * 6.6) + 24);
    alto[tabla] = 38 + cols.length * 15;
  }
  pkg.Elements.Refresh();

  // 2. Relaciones
  var conteo = { Asociacion: 0, Composicion: 0, Agregacion: 0, Herencia: 0, ClaseAsociacion: 0, Dependencia: 0 };
  for (var r = 0; r < rels.length; r++) {
    var padre = clases[rels[r][0]], hijo = clases[rels[r][1]], tipoRel = rels[r][5];
    if (!USAR_COMPOSICION && (tipoRel == "Composicion" || tipoRel == "Agregacion")) tipoRel = "Asociacion";
    var con;
    if (tipoRel == "Herencia") {
      con = hijo.Connectors.AddNew("", "Generalization");
      con.SupplierID = padre.ElementID;
      con.Update();
    } else if (tipoRel == "Dependencia") {
      // Linea punteada con flecha: EMBEDDING_DOCUMENTO --indexa--> clase indexada
      con = hijo.Connectors.AddNew(rels[r][2], "Dependency");
      con.SupplierID = padre.ElementID;
      con.Update();
    } else {
      con = hijo.Connectors.AddNew("", tipoRel == "Composicion" || tipoRel == "Agregacion" ? "Aggregation" : "Association");
      con.SupplierID = padre.ElementID;
      con.SupplierEnd.Cardinality = rels[r][3];
      con.ClientEnd.Cardinality = rels[r][4];
      con.SupplierEnd.Role = rels[r][2];
      if (tipoRel == "Composicion") { con.Subtype = "Strong"; con.SupplierEnd.Aggregation = 2; }
      if (tipoRel == "Agregacion") { con.Subtype = "Weak"; con.SupplierEnd.Aggregation = 1; }
      con.Direction = "Unspecified";
      con.Update();
      if (tipoRel == "ClaseAsociacion") {
        // ROL_PERMISO cuelga de la relacion ROL - PERMISO con una linea punteada
        var ok = false;
        try { ok = clases[rels[r][6]].CreateAssociationClass(con.ConnectorID); } catch (e) { ok = false; }
        if (!ok) Session.Output("No se pudo crear la clase de asociacion " + rels[r][6] + "; revisa la version de EA.");
      }
    }
    hijo.Connectors.Refresh();
    conteo[tipoRel]++;
  }

  // 3. Diagrama general: cada modulo es un bloque; los bloques se acomodan en filas
  var general = pkg.Diagrams.AddNew(NOMBRE, "Class");
  general.Notes = "Diagrama de clases del sistema. Fuente: esquema real de PostgreSQL. Elaboracion propia.";
  general.Update();
  var x = 30, y = 30, altoFila = 0;
  for (var m = 0; m < MODULOS.length; m++) {
    var anchoBloque = 0;
    for (var c1 = 0; c1 < MODULOS[m].columnas.length; c1++) {
      var w1 = 0;
      for (var k1 = 0; k1 < MODULOS[m].columnas[c1].length; k1++) w1 = Math.max(w1, ancho[MODULOS[m].columnas[c1][k1]]);
      anchoBloque += w1 + SEP_X;
    }
    if (x > 30 && x + anchoBloque > ANCHO_MAX_FILA) { x = 30; y += altoFila + SEP_BLOQUE; altoFila = 0; }
    var b = dibujarBloque(general, MODULOS[m].columnas, x, y, clases, ancho, alto);
    x += b.ancho + SEP_BLOQUE - SEP_X;
    altoFila = Math.max(altoFila, b.alto);
  }
  general.DiagramObjects.Refresh();

  // 4. Un diagrama por modulo: sus columnas y, a la derecha, las clases externas indispensables
  if (UN_DIAGRAMA_POR_MODULO) {
    for (var m2 = 0; m2 < MODULOS.length; m2++) {
      var dm = pkg.Diagrams.AddNew(NOMBRE + " - " + MODULOS[m2].titulo, "Class");
      dm.Notes = "Diagrama de clases del modulo " + MODULOS[m2].titulo + ". Elaboracion propia.";
      dm.Update();
      var cols2 = MODULOS[m2].columnas.concat(MODULOS[m2].externas);
      dibujarBloque(dm, cols2, 30, 30, clases, ancho, alto);
      dm.DiagramObjects.Refresh();
    }
  }

  pkg.Diagrams.Refresh();
  Repository.ReloadDiagram(general.DiagramID);
  Repository.OpenDiagram(general.DiagramID);
  var resumen = specs.length + " clases; " + conteo.Asociacion + " asociaciones, " + conteo.Composicion + " composiciones, "
    + conteo.Agregacion + " agregaciones, " + conteo.Herencia + " herencias, " + conteo.ClaseAsociacion + " clase de asociacion y "
    + conteo.Dependencia + " dependencias.";
  Session.Output("Creado: " + resumen);
  Session.Prompt("Diagrama creado: " + resumen, promptOK);
}

main();
