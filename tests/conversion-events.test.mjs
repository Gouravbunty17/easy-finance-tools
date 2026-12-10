import test from 'node:test';
import assert from 'node:assert/strict';
import {embedCopyEvent,contactAcceptedEvents} from '../src/lib/conversionEvents.mjs';
import {sanitizeEventParams} from '../src/lib/analyticsSafety.mjs';

test('embed copy event contains only fixed tool, language and attribution metadata',()=>{
 const e=embedCopyEvent({tool:'tfsa',lang:'fr',attribution:false,code:'private',income:85000});
 assert.deepEqual(e,{name:'embed_code_copy',params:{tool_name:'tfsa_room_calculator',method:'clipboard',surface:'partner_landing',language:'fr',enabled:false}});
 assert.deepEqual(sanitizeEventParams(e.params),e.params);
 assert.equal(embedCopyEvent({tool:'private',lang:'en',attribution:true}),null);
});
test('partner inquiry requires accepted backend response, valid topic and no honeypot',()=>{
 assert.deepEqual(contactAcceptedEvents({topic:'partner',accepted:false}),[]);
 assert.deepEqual(contactAcceptedEvents({topic:'partner',accepted:true,honeypot:'spam'}),[]);
 assert.deepEqual(contactAcceptedEvents({topic:'free text',accepted:true}),[]);
 assert.deepEqual(contactAcceptedEvents({topic:'general',accepted:true}).map(e=>e.name),['contact_submit_success']);
 const events=contactAcceptedEvents({topic:'partner',accepted:true,email:'private@example.com',name:'private',message:'private'});
 assert.deepEqual(events.map(e=>e.name),['contact_submit_success','partner_inquiry']);
 for(const e of events)assert.deepEqual(sanitizeEventParams(e.params),{surface:'contact_form',method:'backend_accepted',inquiry_type:'partner'});
});
test('new event dimensions reject arbitrary input values',()=>{
 assert.deepEqual(sanitizeEventParams({language:'French private text',inquiry_type:'private message',email:'x@example.com',message:'secret',code:'clipboard contents',income:100000}),{});
});
