import {checkMedia,confined,sameFile,localName} from './media.mjs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {lstatSync, readFileSync, realpathSync, readdirSync} from 'node:fs';
import {homedir} from 'node:os';
import {join, basename, extname, dirname, isAbsolute, resolve} from 'node:path';

const hash = b => createHash('sha256').update(b).digest('hex');
export class Stop extends Error {}
export function requireThat(test, code) {
  if (!test) throw new Stop(code);
}
const text = {type:'string',minLength:1,maxLength:4096};
const file = {...text,description:'One filename in the selected local folder, without directories.'};
const token = {...text,pattern:'^[a-f0-9]{24}$'};
const input = {input:file};
const selection = {...input, target:token, expected:text, replacement:text};
const movies = {before_mov:file,after_mov:file,window:{...text,description:'Authorized X,Y,W,H,START,END; pixel origin top left, exclusive end frame.'}};
const write = {authorized:{type:'boolean',enum:[true],description:'True only for a user-requested new output. Each successful write uses one of three shared free exports unless licensed. Stop on license_required.'}};
function tool(name,title,description,properties,optional=[],writes=false) {
  return {name,title,description,inputSchema:{type:'object',properties,required:Object.keys(properties).filter(k=>!optional.includes(k)),additionalProperties:false},
    annotations:{title,readOnlyHint:!writes,destructiveHint:false,idempotentHint:!writes,openWorldHint:false}};
}
export const tools = [
  tool('diagnose','Check a timeline','Free local planning. Inspect a .fcpxml or Premiere interchange .xml. Returns a revision for convert. Findings are not failed clips.',input),
  tool('convert','Convert a timeline to a new file','Export a new file using the revision from diagnose. .xml to .fcpxml or .fcpxml to .xml. Never retry a write automatically.',{...input,revision:token,output:file,...write},[],true),
  tool('locate','Find matching titles','Find the exact original text in a .fcpxml or closed .prproj. Select one target by timing. Only matching locations are returned. FCP offsets use parent time. Use sequence_timecode or start_frame for sequence timing. If unavailable, ask for the occurrence.',{...input,expected:text}),
  tool('replace_title','Save a title change in a new copy','Change exactly one located title in a new sibling copy, keeping the extension. Use original input, target and exact text. Never overwrite or auto-retry.',{...selection,output:file,...write},[],true),
  tool('verify','Verify a saved title change','Replay one title edit against a saved copy. Repeat the same original input, target and texts. Optional independent render comparison needs both MOV files and window. No editor is launched.',{...selection,copy:file,...movies},Object.keys(movies))
];

export function validate(name, args) {
  const schema = tools.find(t=>t.name===name)?.inputSchema;
  requireThat(schema && args && typeof args==='object' && !Array.isArray(args),'invalid_tool_or_arguments');
  for (const k of schema.required) requireThat(Object.hasOwn(args,k),'missing_'+k);
  for (const [k,v] of Object.entries(args)) {
    requireThat(Object.hasOwn(schema.properties,k),'unknown_argument');
    const p=schema.properties[k];
    requireThat(typeof v===p.type && (!p.enum || p.enum.includes(v)) &&
      (p.type!=='string'|| (v.trim() && v.length<=p.maxLength && !v.includes('\0') &&
        (!p.pattern || new RegExp(p.pattern).test(v)))),'invalid_'+k);
  }
}

export function workspace() {
  const root=process.argv[2] || process.env.CONFORM_WORKSPACE || join(homedir(),'Movies','Conform');
  requireThat(isAbsolute(root) && resolve(root)!=='/' && resolve(root)!==homedir(),'choose_dedicated_folder');
  try {
    const dir=realpathSync(root);
    requireThat(dir!=='/' && dir!==homedir() && lstatSync(root).isDirectory(),'choose_dedicated_folder');
    return dir;
  } catch { throw new Stop('select_existing_project_folder_or_create_Movies_Conform'); }
}

export function pathFor(dir,name,extensions,fresh=false) {
  requireThat(!/^[.\s-]|[\\/:\x00-\x1f\x7f]|\s$/.test(name) && Buffer.byteLength(name)<=(fresh?170:255) &&
    extensions.includes(extname(name).toLowerCase()), 'invalid_filename_or_format');
  const path=join(dir,name);
  let stat;
  try { stat=lstatSync(path); } catch(e) { requireThat(e.code==='ENOENT','file_inaccessible'); }
  if (fresh) {
    requireThat(!stat,'output_exists');
    const stem=basename(name,extname(name)).normalize().toLowerCase();
    requireThat(!readdirSync(dir).some(n=>['.report.txt','.plan.json','.ai-editing-request.md','.srt'].some(
      suffix=>n.normalize().toLowerCase()===stem+suffix)), 'sidecar_exists');
  } else requireThat(stat?.isFile() && stat.nlink===1 && sameFile(dirname(realpathSync(path)),dir), 'missing_or_unsafe_file');
  return path;
}
function digest(path) {
  requireThat(lstatSync(path).size<=256*1024**2,'input_too_large');
  return hash(readFileSync(path));
}

function cli() {
  const app=process.argv[3] || process.env.CONFORM_APP || '/Applications/Conform.app';
  const exe=join(app,'Contents','MacOS','conform');
  requireThat(isAbsolute(app) && app.endsWith('.app'),'choose_direct_edition');
  try {
    requireThat(realpathSync(exe)===join(realpathSync(app),'Contents','MacOS','ConformApp'),'wrong_binary');
  } catch {throw new Stop('select_signed_direct_edition_with_CLI');}
  const check=spawnSync('/usr/bin/codesign',['--verify','--strict','-R=anchor apple generic and identifier "tv.zuno.conform" and certificate leaf[subject.OU] = "G5GP2GC2B8"',app],{timeout:20000});
  requireThat(check.status===0,'invalid_app_signature');
  const version=spawnSync(exe,['--version'],{encoding:'utf8',timeout:8000});
  const m=/^Conform (\d+)\.(\d+)\.(\d+) \((\d+)\)\s*$/.exec(version.stdout);
  requireThat(version.status===0 && m && Number(m[1])===1 && (Number(m[2])>0 || Number(m[3])>=13) &&
    Number(m[4])>=59,'requires_Conform_1_0_13_build_59_or_compatible');
  return exe;
}
function run(exe,command,source,options) {
  const r=spawnSync(exe,[command,source,...options,'--json'],{encoding:'utf8',timeout:600000,maxBuffer:32*1024*1024});
  let j;
  try {j=JSON.parse(r.stdout);} catch {throw new Stop('no_confirmed_result_inspect_output_before_retry');}
  if (r.status!==0 || j?.error) {
    const c=j?.error?.code;
    throw new Stop(typeof c==='string' && /^[a-z0-9_]{1,72}$/.test(c)? c:'operation_failed_check_local_output');
  }
  requireThat(j.command===command && ['ok','review_required'].includes(j.status) && j.error===null,'unexpected_CLI_result');
  return j;
}
function inventory(exe,path,expected) {
  const j=run(exe,'diagnose',path,['--title-edit']);
  requireThat(j.schema==='conform-premiere-title-edit/v1' && j.observed==='source_inventory' &&
    j.source_sha256===digest(path),'inventory_changed');
  const matches=[];
  for(const [i,s] of j.sequences.entries()) for(const t of s.titles) {
    if(typeof t.text!=='string' || t.text.normalize()!==expected.normalize()) continue;
    const ids=[j.project_id,s.sequence_id,t.title_id];
    const target=hash(JSON.stringify(ids)).slice(0,24);
    matches.push({ids,original:t.text,location:{target,inventory_sequence_index:i,ordinal:t.ordinal,offset:t.offset,duration:t.duration,
      lane:t.lane,enabled:t.enabled,sequence_timecode:t.sequence_timecode,start_frame:t.start_frame,end_frame_exclusive:t.end_frame_exclusive,constraint:t.constraint}});
  }
  return matches;
}
function transfer(dir,exe,path,a,writing) {
  const reverse=extname(path).toLowerCase()==='.xml';
  const revision=hash(JSON.stringify([path,digest(path)])).slice(0,24);
  requireThat(checkMedia(dir,path),'use_UTF8_XML_and_local_media_inside_selected_folder');
  const flags=reverse?['--to-final-cut']:[];
  if (writing) {
    requireThat(a.revision===revision,'source_changed_diagnose_again');
    flags.push('-o',pathFor(dir,a.output,[reverse?'.fcpxml':'.xml'],true));
  }
  const j=run(exe,writing?'convert':'diagnose',path,flags);
  requireThat(hash(JSON.stringify([path,digest(path)])).slice(0,24)===revision,'source_changed_check_output');
  requireThat(reverse?j.schema==='conform-premiere-to-final-cut/v1':j.schema_version===1,'unknown_schema');
  const observed=reverse?j.observed:j.summary.observed;
  requireThat(observed===(writing?'written_xml':'plan_only'),'wrong_operation');
  const issues=reverse?j.findings:[...j.unsupported_elements,...j.manual_review_required];
  const result={status:j.status,observed,revision,findings:issues.length,
    checks:[...new Set(issues.map(f=>f.code).filter(c=>/^[a-zA-Z0-9_]+$/.test(c)))].slice(0,12),
    editor_verified:false};
  if(writing){
    const all=reverse ? Object.entries(j.output_files).map(([kind,path])=>({kind,path})) : j.output_files;
    const files=Object.fromEntries(all.map(f=>[f.kind,f.path]));
    result.artifacts=all.map(f=>{
      requireThat(confined(dir,f.path),'unsafe_or_missing_artifact');
      return {kind:f.kind,file:localName(dir,f.path)};
    });
    const out=pathFor(dir,a.output,[reverse?'.fcpxml':'.xml']);
    requireThat(sameFile(files[reverse?'fcpxml':'xmeml'],out) && lstatSync(out).size>0,'missing_export');
    result.output=a.output;
    result.sha256=digest(out);
    for(const kind of ['report','ai_editing_request','plan']){
      if(!files[kind]) continue;
      const name=basename(files[kind]);
      requireThat(sameFile(files[kind],pathFor(dir,name,['.txt','.md','.json'])) && lstatSync(files[kind]).size>0,'missing_sidecar');
      result[kind]=name;
    }
    requireThat(reverse || result.ai_editing_request,'missing_instructions');
  }
  return result;
}
// Engine errors can contain local paths. Only forward known, actionable explanations.
const movieAdvice=new Map([
  ['Choose two distinct local MOV exports.', 'supply_distinct_exports'],
  ['Local FFmpeg and FFprobe are required for render comparisons.', 'missing_local_ffmpeg_or_ffprobe'],
  ['Render formats, clocks, or durations differ.', 'match_export_formats_clocks_and_durations'],
  ['Use an even, bounded rectangle and a valid end-exclusive frame range.', 'check_rectangle_and_frame_range'],
  ['Use x,y,width,height,start_frame,end_frame_exclusive.', 'check_rectangle_and_frame_range'],
  ['Supply one video stream and one stereo PCM stream per MOV.', 'supply_one_video_and_one_stereo_pcm_stream'],
  ['Use matching SDR exports without rotation or alpha, and stereo integer PCM.', 'check_sdr_video_and_stereo_pcm'],
  ['HDR render comparisons are unsupported.', 'hdr_comparison_unsupported'],
  ['An export changed during comparison.', 'export_changed_during_comparison'],
  ['Could not decode the entire local MOV export.', 'check_mov_decoding']
]);
export function renderSummary(r) {
  if (!r) return null;
  const common={supplied_movies_only:true, glyph_content_verified:false, project_binding_verified:false};
  const complete=!Object.hasOwn(r,'reason') && Number.isSafeInteger(r.changed_frames) && r.changed_frames>=0 &&
    Number.isSafeInteger(r.outside_frames) && r.outside_frames>=0 && r.outside_frames<=r.changed_frames &&
    typeof r.stereo_pcm_matches==='boolean' && Number.isSafeInteger(r.samples_per_channel) && r.samples_per_channel>0;
  if(!complete) return {...common,comparison_completed:false,checks_passed:false,
    issues:[movieAdvice.get(r.reason)??'comparison_unavailable']};
  const issues=[];
  if(!r.changed_frames) issues.push('no_video_change');
  if(r.outside_frames) issues.push('change_outside_window');
  if(!r.stereo_pcm_matches) issues.push('stereo_pcm_mismatch');
  if(!issues.length && r.checks_passed!==true) issues.push('comparison_not_confirmed');
  return {...common,comparison_completed:true,checks_passed:!issues.length,issues,
    changed_frames:r.changed_frames,outside_frames:r.outside_frames,
    stereo_pcm_matches:r.stereo_pcm_matches,samples_per_channel:r.samples_per_channel};
}

export function invoke(name,a) {
  validate(name,a);
  const dir=workspace();
  const transferMode=['diagnose','convert'].includes(name);
  const path=pathFor(dir,a.input,transferMode?['.fcpxml','.xml']:['.fcpxml','.prproj']);
  const exe=cli();
  if(transferMode) return transfer(dir,exe,path,a,name==='convert');
  const found=inventory(exe,path,a.expected);
  if(name==='locate') {
    requireThat(found.length<=100,'too_many_matches_refine_source');
    return {matches:found.map(m=>m.location)};
  }
  const hits=found.filter(m=>m.location.target===a.target);
  requireThat(hits.length===1 && a.expected.normalize()!==a.replacement.normalize(),'target_or_text_changed_locate_again');
  const [project,sequence,title]=hits[0].ids;
  const flags=['--title-edit','--project-id',project,'--sequence-id',sequence,'--title-id',title,
    '--expect-text',hits[0].original,'--new-text',a.replacement];
  const writeCopy=name==='replace_title';
  const other=pathFor(dir,writeCopy?a.output:a.copy,[extname(path).toLowerCase()],writeCopy);
  flags.push(writeCopy?'-o':'--reopened',other);
  if(Object.keys(movies).some(k=>Object.hasOwn(a,k))) {
    requireThat(a.before_mov && a.after_mov && /^\d+(,\d+){5}$/.test(a.window),'supply_both_movies_and_window');
    flags.push('--before-mov',pathFor(dir,a.before_mov,['.mov']),'--after-mov',pathFor(dir,a.after_mov,['.mov']),'--window',a.window);
  }
  const j=run(exe,writeCopy?'convert':'diagnose',path,flags);
  requireThat(j.schema==='conform-premiere-title-edit/v1' && j.observed===(writeCopy?'verified_copy':'saved_file_comparison') &&
    j.file_sha256===digest(other) && (!writeCopy || j.document_matches_intent===true),'incomplete_readback');
  const requested=Object.hasOwn(a,'before_mov');
  const render=renderSummary(j.render_comparison ?? (requested ? {} : null));
  const status=render && !render.checks_passed && j.status==='ok' ? 'review_required' : j.status;
  return {status,observed:j.observed,copy:basename(other),sha256:j.file_sha256,
    exact_document:j.document_matches_intent,target_text:j.target_text_matches,listed_titles:j.listed_titles_match,
    listed_data:j.listed_title_data_match,editor_verified:false,render};
}
