import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {testVoucher,voucherSummary} from '../test-voucher.js';
test('Private test voucher is fail-closed outside sandbox and cannot create monetary value',()=>{
 const env={VIEWLY_BILLING_MODE:'sandbox',VIEWLY_BILLING_SANDBOX_ALLOWED:'true',VIEWLY_TEST_VOUCHER_SHA256:createHash('sha256').update('test-fixture').digest('hex')};
 const fail=(status,msg)=>Object.assign(Error(msg),{status});
 assert.equal(testVoucher('test-fixture',fail,env),true);
 assert.deepEqual(voucherSummary(true,12345),{test_voucher_applied:true,test_voucher_percent:100,test_voucher_discount_cents:12345,amount_due_cents:0});
 assert.equal(testVoucher('',fail,env),false);
 for(const code of ['incorrect',123,'a'.repeat(129)])assert.throws(()=>testVoucher(code,fail,env),e=>e.status===422);
 assert.throws(()=>testVoucher('test-fixture',fail,{...env,VIEWLY_BILLING_MODE:'live'}),e=>e.status===422);
 assert.throws(()=>testVoucher('test-fixture',fail,{...env,VIEWLY_TEST_VOUCHER_SHA256:''}),e=>e.status===422);
});
