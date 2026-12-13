import {createHash,timingSafeEqual} from 'node:crypto';
// Optional private voucher: never grants a real payment, balance or cash entitlement.
export function testVoucher(code,fail,env=process.env){
 if(code===undefined||code===null||code==='')return false;
 const hash=env.VIEWLY_TEST_VOUCHER_SHA256||'';
 if(env.VIEWLY_BILLING_MODE!=='sandbox'||env.VIEWLY_BILLING_SANDBOX_ALLOWED!=='true'||typeof code!=='string'||code.length>128||! /^[a-f0-9]{64}$/.test(hash))throw fail(422,'Test voucher unavailable or invalid.');
 const actual=createHash('sha256').update(code.trim()).digest();
 if(!timingSafeEqual(actual,Buffer.from(hash,'hex')))throw fail(422,'Test voucher unavailable or invalid.');
 return true;
}
export function voucherSummary(valid,amount){return valid?{test_voucher_applied:true,test_voucher_percent:100,test_voucher_discount_cents:amount,amount_due_cents:0}:{};}
