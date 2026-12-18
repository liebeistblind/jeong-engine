/** Treat Enter in a settings field as Apply, never as the outside form action. */
export function bindSettingsSubmit(dialog,form,apply){
 function commit(){
  // Move focus as a pointer click would. On blur, a changed input can still
  // emit change; it must happen before Apply reports a validation error.
  apply.focus({preventScroll:true});
  apply.click();
 }
 dialog.addEventListener('keydown',event=>{
  if(event.key!=='Enter'||event.isComposing||event.defaultPrevented||
   !event.target.matches('input:not([type=checkbox],[type=radio],[type=button],[type=submit],[type=reset])'))return;
  event.preventDefault();
  if(!event.repeat)commit();
 });
 // Also catch a native implicit submit from controls this shortcut leaves alone.
 form.addEventListener('submit',event=>{
  if(!dialog.open)return;
  event.preventDefault();
  event.stopImmediatePropagation();
  commit();
 },true);
}
