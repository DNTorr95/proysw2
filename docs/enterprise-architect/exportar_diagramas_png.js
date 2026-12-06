!INC Local Scripts.EAConstants-JScript

/*
 Exporta como imagen PNG todos los diagramas del paquete seleccionado (y de sus subpaquetes).

 USO
  1. En EA: Specialize > Scripting. En el grupo "Project Browser" crear un script JScript nuevo,
     pegar este contenido y guardar.
  2. En el Project Browser seleccionar el paquete (por ejemplo "Diagrama de Clases").
  3. Clic derecho sobre el paquete > Scripts > (este script).
  4. Las imagenes quedan en CARPETA (se crea si no existe), una por diagrama, con el nombre del diagrama.

 OPCIONES
  CARPETA   -> donde se guardan las imagenes.
  FORMATO   -> "png" (recomendado para el documento), "jpg", "bmp", "gif" o "emf" (vectorial, para Word).
  RECURSIVO -> true incluye los subpaquetes, cada uno en su propia subcarpeta.
*/

var CARPETA = "C:\\Diagramas_EA";
var FORMATO = "png";
var RECURSIVO = true;

var fso = new ActiveXObject("Scripting.FileSystemObject");

function crearCarpeta(ruta) {
  if (!fso.FolderExists(ruta)) {
    var padre = fso.GetParentFolderName(ruta);
    if (padre != "" && !fso.FolderExists(padre)) crearCarpeta(padre);
    fso.CreateFolder(ruta);
  }
}

// Quita caracteres que Windows no admite en nombres de archivo
function limpiar(nombre) {
  return String(nombre).replace(/[\\\/:\*\?"<>\|]/g, "_").replace(/\s+$/, "");
}

function exportarPaquete(proyecto, pkg, carpeta) {
  var total = 0;
  crearCarpeta(carpeta);
  for (var i = 0; i < pkg.Diagrams.Count; i++) {
    var d = pkg.Diagrams.GetAt(i);
    var archivo = carpeta + "\\" + limpiar(d.Name) + "." + FORMATO;
    // Abrir y recargar el diagrama asegura que la imagen refleje su estado actual
    Repository.OpenDiagram(d.DiagramID);
    Repository.ReloadDiagram(d.DiagramID);
    if (proyecto.PutDiagramImageToFile(d.DiagramGUID, archivo, 1)) {
      Session.Output("OK  " + archivo);
      total++;
    } else {
      Session.Output("ERROR al exportar: " + d.Name);
    }
    Repository.CloseDiagram(d.DiagramID);
  }
  if (RECURSIVO) {
    for (var p = 0; p < pkg.Packages.Count; p++) {
      var sub = pkg.Packages.GetAt(p);
      total += exportarPaquete(proyecto, sub, carpeta + "\\" + limpiar(sub.Name));
    }
  }
  return total;
}

function main() {
  var pkg = Repository.GetTreeSelectedPackage();
  if (pkg == null) { Session.Prompt("Selecciona en el Project Browser el paquete a exportar.", promptOK); return; }
  Repository.EnsureOutputVisible("Script");
  Repository.ClearOutput("Script");
  var total = exportarPaquete(Repository.GetProjectInterface(), pkg, CARPETA + "\\" + limpiar(pkg.Name));
  Session.Prompt(total + " diagrama(s) exportado(s) en " + CARPETA + "\\" + limpiar(pkg.Name), promptOK);
}

main();
