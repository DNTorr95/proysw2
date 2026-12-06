!INC Local Scripts.EAConstants-JScript

/*
 Proyecto 25 - Diagrama de clases del sistema (Enterprise Architect 15 o superior)
 Generado a partir de la base de datos REAL del sistema (PostgreSQL 16, migraciones Flyway V1 a V9):
 47 clases y 69 relaciones (una por cada clave foranea real), tipificadas asi:
  - 51 asociaciones.
  - 12 composiciones (rombo negro): la parte nace y muere con el todo. 4 respaldadas en el backend
    con cascade = ALL (Tramite-DocumentoTramite, TipoTramite-RequisitoTipoTramite, Poa-ActividadPoa,
    InformeMensual-DetalleInforme) y 8 por su significado (historiales, dictamen, cadena del RPA, OCR).
  - 3 agregaciones (rombo blanco): Expediente agrupa ArchivoAdjunto y Tramite; PeriodoAcademico agrupa Grupo.
  - 3 generalizaciones: Estudiante, Docente y PersonalAdministrativo son subtipos de Persona
    (comparten id_persona como PK y FK). En estilo CLASES el subtipo no repite idPersona.

 USO
  1. En EA: Specialize > Scripting (o Tools > Scripting). Crear un grupo "Project Browser"
     y dentro un script JScript nuevo. Pegar este contenido y guardar.
  2. En el Project Browser seleccionar un paquete VACIO (por ejemplo "Diagrama de Clases").
  3. Clic derecho sobre el paquete > Scripts > (este script).

 QUE GENERA (version limpia para el documento)
  - "Diagrama de clases - Proyecto 25": mapa general con las 47 clases SOLO con su nombre y sus 69 relaciones.
  - "Diagrama de clases - 1 Seguridad" ... "7 Servicios IA": un diagrama por modulo, en orden, con los atributos
    de sus clases y solo las clases externas indispensables (por ejemplo Estudiante en Academica, Usuario en RPA).
  - Los atributos idXxx foraneos no se muestran: la linea de la relacion ya los representa.

 OPCIONES (cambiar abajo antes de ejecutar)
  ESTILO = "CLASES" -> nombres PascalCase / camelCase y tipos Java (diagrama de clases de diseno).
  ESTILO = "DATOS"  -> nombres y tipos SQL tal como estan en PostgreSQL (diseno logico de datos).
  MOSTRAR_FK = true -> vuelve a mostrar los atributos id_* foraneos.
  GENERAL_SOLO_NOMBRES = false -> el diagrama general muestra tambien los atributos.
  UN_DIAGRAMA_POR_MODULO = false -> solo crea el diagrama general.
*/

var ESTILO = "CLASES";
var MOSTRAR_FK = false;
var GENERAL_SOLO_NOMBRES = true;
var UN_DIAGRAMA_POR_MODULO = true;
var NOMBRE = "Diagrama de clases - Proyecto 25";
var ANCHO = 260;   // ancho de cada clase en los diagramas por modulo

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

// [clase padre / todo / supertipo, clase hija / parte / subtipo (tiene la FK), rol,
//  multiplicidad padre, multiplicidad hija, tipo: Asociacion | Composicion | Agregacion | Herencia]
var rels = [
    ["poa", "actividad_poa", "poa", "1", "0..*", "Composicion"],
    ["tramite", "alerta", "tramite", "1", "0..*", "Asociacion"],
    ["usuario", "alerta", "usuario_atencion", "0..1", "0..*", "Asociacion"],
    ["correspondencia", "archivo_adjunto", "correspondencia", "0..1", "0..*", "Asociacion"],
    ["expediente", "archivo_adjunto", "expediente", "0..1", "0..*", "Agregacion"],
    ["usuario", "archivo_adjunto", "usuario_carga", "1", "0..*", "Asociacion"],
    ["docente", "asignacion_docente", "docente", "1", "0..*", "Asociacion"],
    ["grupo", "asignacion_docente", "grupo", "1", "0..*", "Asociacion"],
    ["usuario", "bitacora_auditoria", "usuario", "0..1", "0..*", "Asociacion"],
    ["destinatario", "correspondencia", "destinatario", "1", "0..*", "Asociacion"],
    ["usuario", "correspondencia", "usuario_registro", "1", "0..*", "Asociacion"],
    ["informe_mensual", "detalle_informe", "informe", "1", "0..*", "Composicion"],
    ["tramite", "dictamen", "tramite", "1", "0..1", "Composicion"],
    ["persona", "docente", "persona", "1", "0..1", "Herencia"],
    ["archivo_adjunto", "documento_tramite", "archivo", "0..1", "0..*", "Asociacion"],
    ["requisito_tipo_tramite", "documento_tramite", "requisito", "0..1", "0..*", "Asociacion"],
    ["tramite", "documento_tramite", "tramite", "1", "0..*", "Composicion"],
    ["ejecucion_rpa", "ejecucion_rpa", "ejecucion_origen", "0..1", "0..1", "Asociacion"],
    ["proceso_rpa", "ejecucion_rpa", "proceso", "1", "0..*", "Asociacion"],
    ["usuario", "ejecucion_rpa", "usuario", "1", "0..*", "Asociacion"],
    ["usuario", "ejecucion_rpa", "usuario_revisor", "1", "0..*", "Asociacion"],
    ["persona", "estudiante", "persona", "1", "0..1", "Herencia"],
    ["actividad_poa", "evento", "actividad", "0..1", "0..*", "Asociacion"],
    ["estudiante", "expediente", "estudiante", "0..1", "0..*", "Asociacion"],
    ["archivo_adjunto", "extraccion_ocr", "archivo", "1", "0..1", "Composicion"],
    ["usuario", "extraccion_ocr", "usuario_validacion", "0..1", "0..*", "Asociacion"],
    ["materia", "grupo", "materia", "1", "0..*", "Asociacion"],
    ["periodo_academico", "grupo", "periodo", "1", "0..*", "Agregacion"],
    ["estado_tramite", "historial_estado", "estado_destino", "1", "0..*", "Asociacion"],
    ["estado_tramite", "historial_estado", "estado_origen", "0..1", "0..*", "Asociacion"],
    ["tramite", "historial_estado", "tramite", "1", "0..*", "Composicion"],
    ["transicion_estado", "historial_estado", "transicion", "0..1", "0..*", "Asociacion"],
    ["usuario", "historial_estado", "usuario", "1", "0..*", "Asociacion"],
    ["ejecucion_rpa", "incidencia_rpa", "ejecucion", "1", "0..*", "Composicion"],
    ["ejecucion_rpa", "incidencia_rpa", "reejecucion", "0..1", "0..*", "Asociacion"],
    ["ejecucion_rpa", "informe_mensual", "ejecucion", "1", "0..1", "Composicion"],
    ["plantilla_documento", "informe_mensual", "plantilla", "1", "0..*", "Asociacion"],
    ["estudiante", "inscripcion", "estudiante", "1", "0..*", "Asociacion"],
    ["grupo", "inscripcion", "grupo", "1", "0..*", "Asociacion"],
    ["usuario", "modelo_prediccion", "usuario", "0..1", "0..*", "Asociacion"],
    ["informe_mensual", "notificacion_correo", "informe", "1", "0..1", "Composicion"],
    ["usuario", "notificacion_correo", "usuario_autoriza", "0..1", "0..*", "Asociacion"],
    ["persona", "personal_administrativo", "persona", "1", "0..1", "Herencia"],
    ["estudiante", "registro_migracion", "estudiante", "1", "0..*", "Asociacion"],
    ["tipo_tramite", "requisito_tipo_tramite", "tipo_tramite", "1", "0..*", "Composicion"],
    ["permiso", "rol_permiso", "permiso", "1", "0..*", "Asociacion"],
    ["rol", "rol_permiso", "rol", "1", "0..*", "Asociacion"],
    ["actividad_poa", "seguimiento_actividad", "actividad", "1", "0..*", "Composicion"],
    ["evento", "seguimiento_actividad", "evento", "0..1", "0..*", "Asociacion"],
    ["correspondencia", "seguimiento_correspondencia", "correspondencia", "1", "0..*", "Composicion"],
    ["estudiante", "titulado", "estudiante", "1", "0..1", "Asociacion"],
    ["trabajo_grado", "titulado", "trabajo", "0..1", "0..*", "Asociacion"],
    ["archivo_adjunto", "trabajo_grado", "archivo", "0..1", "0..*", "Asociacion"],
    ["estudiante", "trabajo_grado", "estudiante", "1", "0..*", "Asociacion"],
    ["estado_tramite", "tramite", "estado_actual", "1", "0..*", "Asociacion"],
    ["estudiante", "tramite", "estudiante", "1", "0..*", "Asociacion"],
    ["expediente", "tramite", "expediente", "0..1", "0..*", "Agregacion"],
    ["tipo_tramite", "tramite", "tipo_tramite", "1", "0..*", "Asociacion"],
    ["usuario", "tramite", "usuario_registro", "1", "0..*", "Asociacion"],
    ["archivo_adjunto", "transferencia_autoridad", "archivo_respaldo", "0..1", "0..*", "Asociacion"],
    ["usuario", "transferencia_autoridad", "usuario_destino", "1", "0..*", "Asociacion"],
    ["usuario", "transferencia_autoridad", "usuario_origen", "1", "0..*", "Asociacion"],
    ["estado_tramite", "transicion_estado", "estado_destino", "1", "0..*", "Asociacion"],
    ["estado_tramite", "transicion_estado", "estado_origen", "1", "0..*", "Asociacion"],
    ["persona", "usuario", "persona", "1", "0..1", "Asociacion"],
    ["rol", "usuario", "rol", "1", "0..*", "Asociacion"],
    ["correspondencia", "vinculo_correspondencia", "correspondencia", "1", "0..*", "Asociacion"],
    ["usuario", "vinculo_correspondencia", "usuario", "1", "0..*", "Asociacion"],
    ["correspondencia", "vinculo_correspondencia", "vinculado", "1", "0..*", "Asociacion"]
];

var MODULOS = ["Seguridad", "Tramites", "Correspondencia", "Academica", "Titulacion_POA", "RPA", "Servicios_IA"];

// Diagrama de cada modulo: titulo y clases que aparecen, con su posicion [left, top].
// Solo se incluyen las clases del modulo y las externas indispensables para entenderlo; las demas
// relaciones de una clase se ven en el diagrama de su propio modulo. Las partes quedan junto a su todo.
var DIAGRAMAS_MODULO = [
  { titulo: "1 Seguridad", clases: {
      persona: [340, 40], usuario: [650, 40], rol: [960, 40], rol_permiso: [960, 180], permiso: [960, 300],
      personal_administrativo: [30, 240], estudiante: [340, 240], docente: [650, 240],
      bitacora_auditoria: [30, 420], transferencia_autoridad: [650, 420] } },
  { titulo: "2 Tramites", clases: {
      tipo_tramite: [30, 40], requisito_tipo_tramite: [30, 230], documento_tramite: [30, 370],
      tramite: [340, 40], dictamen: [340, 250],
      historial_estado: [650, 40], estudiante: [650, 230], expediente: [650, 370],
      estado_tramite: [960, 40], transicion_estado: [960, 180] } },
  { titulo: "3 Correspondencia", clases: {
      destinatario: [30, 40], correspondencia: [340, 40], seguimiento_correspondencia: [340, 280],
      vinculo_correspondencia: [650, 40], archivo_adjunto: [650, 180], expediente: [960, 180] } },
  { titulo: "4 Academica", clases: {
      periodo_academico: [30, 40], materia: [30, 250], grupo: [340, 40], inscripcion: [340, 250],
      estudiante: [340, 410], asignacion_docente: [650, 40], registro_migracion: [650, 410], docente: [960, 40] } },
  { titulo: "5 Titulacion y POA", clases: {
      poa: [30, 40], actividad_poa: [30, 200], evento: [340, 40], seguimiento_actividad: [340, 200],
      trabajo_grado: [650, 40], titulado: [650, 220], estudiante: [960, 130] } },
  { titulo: "6 RPA", clases: {
      proceso_rpa: [30, 40], incidencia_rpa: [30, 260], ejecucion_rpa: [340, 40], usuario: [340, 340],
      informe_mensual: [650, 40], detalle_informe: [650, 310], plantilla_documento: [960, 40],
      notificacion_correo: [960, 230] } },
  { titulo: "7 Servicios IA", clases: {
      archivo_adjunto: [30, 40], extraccion_ocr: [340, 40], tramite: [30, 260], alerta: [340, 260],
      modelo_prediccion: [650, 40], embedding_documento: [650, 280] } }
];

// Oculta atributos y operaciones en un diagrama (solo nombres de clase)
function soloNombres(d) {
  var s = d.ExtendedStyle == null ? "" : String(d.ExtendedStyle);
  s = s.indexOf("HideAtts=") >= 0 ? s.replace(/HideAtts=\d/, "HideAtts=1") : s + "HideAtts=1;";
  s = s.indexOf("HideOps=") >= 0 ? s.replace(/HideOps=\d/, "HideOps=1") : s + "HideOps=1;";
  d.ExtendedStyle = s;
  d.Update();
}

function pascal(s) {
  var p = s.split("_"), r = "";
  for (var i = 0; i < p.length; i++) r += p[i].charAt(0).toUpperCase() + p[i].substring(1);
  return r;
}
function camel(s) { var r = pascal(s); return r.charAt(0).toLowerCase() + r.substring(1); }

function tipoJava(t) {
  var u = t.toUpperCase();
  if (u == "INTEGER") return "Integer";
  if (u == "BIGINT") return "Long";
  if (u == "SMALLINT") return "Short";
  if (u == "BOOLEAN") return "Boolean";
  if (u == "DATE") return "LocalDate";
  if (u == "TIMESTAMP") return "LocalDateTime";
  if (u == "TIME") return "LocalTime";
  if (u.indexOf("NUMERIC") == 0) return "BigDecimal";
  if (u.indexOf("VARCHAR") == 0 || u == "TEXT" || u.indexOf("CHAR") == 0) return "String";
  if (u == "JSONB") return "String";
  if (u.indexOf("VECTOR") == 0) return "float[]";
  return t;
}

function nombreClase(t) { return ESTILO == "CLASES" ? pascal(t) : t; }

function buscarDiagrama(pkg, nombre) {
  for (var d = 0; d < pkg.Diagrams.Count; d++) if (pkg.Diagrams.GetAt(d).Name == nombre) return true;
  return false;
}

function colocar(diagrama, elemento, left, top, alto, ancho) {
  var w = ancho || ANCHO;
  var o = diagrama.DiagramObjects.AddNew("l=" + left + ";r=" + (left + w) + ";t=" + top + ";b=" + (top + alto) + ";", "");
  o.ElementID = elemento.ElementID;
  o.Update();
}

function main() {
  var pkg = Repository.GetTreeSelectedPackage();
  if (pkg == null) { Session.Prompt("Selecciona en el Project Browser el paquete donde crear el diagrama.", promptOK); return; }
  if (buscarDiagrama(pkg, NOMBRE)) {
    Session.Prompt("Ya existe '" + NOMBRE + "' en este paquete. No se ha duplicado. Usa un paquete vacio para regenerar.", promptOK);
    return;
  }

  var clases = {}, alturas = {}, modulo = {}, subtipos = {};
  for (var s0 = 0; s0 < rels.length; s0++) if (rels[s0][5] == "Herencia") subtipos[rels[s0][1]] = true;
  for (var i = 0; i < specs.length; i++) {
    var tabla = specs[i][0], mod = specs[i][1], cols = specs[i][2].split("|");
    var el = pkg.Elements.AddNew(nombreClase(tabla), "Class");
    el.Stereotype = "entity";
    el.Notes = "Modulo: " + mod + ". Tabla PostgreSQL: " + tabla + ".";
    el.Update();
    var visibles = 0;
    for (var j = 0; j < cols.length; j++) {
      var c = cols[j].split(":"), col = c[0], tipo = c[1], claves = c[2], nulo = c[3] == "N";
      var esFk = claves.indexOf("FK") >= 0, esPk = claves.indexOf("PK") >= 0;
      if (ESTILO == "CLASES" && !MOSTRAR_FK && esFk && !esPk) continue;
      // En estilo CLASES el subtipo hereda el identificador de Persona: no se repite
      if (ESTILO == "CLASES" && subtipos[tabla] && esPk && esFk) continue;
      var att = el.Attributes.AddNew(ESTILO == "CLASES" ? camel(col) : col, ESTILO == "CLASES" ? tipoJava(tipo) : tipo);
      att.Visibility = ESTILO == "CLASES" ? "Private" : "Public";
      att.Pos = j;   // mismo orden que la tabla (la PK primero)
      if (claves != "") att.Stereotype = claves;
      if (esPk) att.IsID = true;
      if (nulo) { att.LowerBound = "0"; att.UpperBound = "1"; }
      att.Notes = "Columna " + col + " " + tipo + (nulo ? " (opcional)" : " (obligatoria)");
      att.Update();
      visibles++;
    }
    el.Attributes.Refresh();
    clases[tabla] = el; modulo[tabla] = mod;
    alturas[tabla] = 50 + visibles * 16;
  }
  pkg.Elements.Refresh();

  // Diagrama general: una columna por modulo. Con GENERAL_SOLO_NOMBRES es un mapa compacto (sin atributos).
  var general = pkg.Diagrams.AddNew(NOMBRE, "Class");
  general.Notes = "Diagrama de clases del sistema completo. Fuente: esquema real de PostgreSQL. Elaboracion propia.";
  general.Update();
  if (GENERAL_SOLO_NOMBRES) soloNombres(general);
  var paso = GENERAL_SOLO_NOMBRES ? 240 : 340, anchoG = GENERAL_SOLO_NOMBRES ? 200 : 290;
  for (var m = 0; m < MODULOS.length; m++) {
    var top = 40;
    for (var k = 0; k < specs.length; k++) {
      if (specs[k][1] != MODULOS[m]) continue;
      var altoG = GENERAL_SOLO_NOMBRES ? 56 : alturas[specs[k][0]];
      colocar(general, clases[specs[k][0]], 30 + m * paso, top, altoG, anchoG);
      top += altoG + (GENERAL_SOLO_NOMBRES ? 30 : 40);
    }
  }
  general.DiagramObjects.Refresh();

  // Relaciones (una por clave foranea). Origen = hija/parte/subtipo; destino = padre/todo/supertipo.
  var creadas = 0, conteo = { Asociacion: 0, Composicion: 0, Agregacion: 0, Herencia: 0 };
  for (var r = 0; r < rels.length; r++) {
    var padre = clases[rels[r][0]], hijo = clases[rels[r][1]], tipoRel = rels[r][5] || "Asociacion";
    if (!padre || !hijo) { Session.Output("Relacion omitida: " + rels[r][0] + " -> " + rels[r][1]); continue; }
    var con;
    if (tipoRel == "Herencia") {
      con = hijo.Connectors.AddNew("", "Generalization");
      con.SupplierID = padre.ElementID;
    } else {
      // Sin nombre de conector: solo el rol, para no repetir la etiqueta (tramite / +tramite)
      con = hijo.Connectors.AddNew("", tipoRel == "Asociacion" ? "Association" : "Aggregation");
      con.SupplierID = padre.ElementID;
      con.ClientEnd.Cardinality = rels[r][4];
      con.SupplierEnd.Cardinality = rels[r][3];
      con.SupplierEnd.Role = rels[r][2];
      if (tipoRel == "Composicion") { con.Subtype = "Strong"; con.SupplierEnd.Aggregation = 2; }  // rombo negro en el todo
      if (tipoRel == "Agregacion") { con.Subtype = "Weak"; con.SupplierEnd.Aggregation = 1; }     // rombo blanco en el todo
      con.Direction = "Unspecified";   // sin puntas de flecha: solo rombos y multiplicidades
    }
    con.Update();
    hijo.Connectors.Refresh();
    conteo[tipoRel]++;
    creadas++;
  }
  Session.Output("Relaciones: " + conteo.Asociacion + " asociaciones, " + conteo.Composicion + " composiciones, "
    + conteo.Agregacion + " agregaciones, " + conteo.Herencia + " generalizaciones.");

  // Un diagrama por modulo, numerado en orden, con sus clases y solo las externas indispensables
  if (UN_DIAGRAMA_POR_MODULO) {
    for (var m2 = 0; m2 < DIAGRAMAS_MODULO.length; m2++) {
      var def = DIAGRAMAS_MODULO[m2];
      var dm = pkg.Diagrams.AddNew(NOMBRE.replace(" - Proyecto 25", "") + " - " + def.titulo, "Class");
      dm.Notes = "Diagrama de clases del modulo " + def.titulo + ". Elaboracion propia.";
      dm.Update();
      for (var t in def.clases) {
        if (!clases[t]) { Session.Output("Clase no encontrada en " + def.titulo + ": " + t); continue; }
        colocar(dm, clases[t], def.clases[t][0], def.clases[t][1], alturas[t]);
      }
      dm.DiagramObjects.Refresh();
    }
  }

  pkg.Diagrams.Refresh();
  Repository.ReloadDiagram(general.DiagramID);
  Repository.OpenDiagram(general.DiagramID);
  Session.Output("Creado: " + NOMBRE + " (" + specs.length + " clases, " + creadas + " relaciones, estilo " + ESTILO + ").");
  Session.Prompt("Diagrama creado: " + specs.length + " clases y " + creadas + " relaciones (" + conteo.Composicion
    + " composiciones, " + conteo.Agregacion + " agregaciones, " + conteo.Herencia + " generalizaciones). "
    + "Usa Layout > Diagram Layout si quieres reordenar.", promptOK);
}

main();
