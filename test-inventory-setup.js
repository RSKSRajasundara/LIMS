/**
 * Quick Test Script - Verify Inventory Deduction Setup
 * Run this in the browser console on the Admin Portal
 */

(async function testInventoryDeduction() {
  console.log('🧪 Testing Inventory Deduction Setup\n');
  console.log('=' .repeat(60));
  
  const token = localStorage.getItem('lims_token');
  if (!token) {
    console.error('❌ Not logged in! Please login first.');
    return;
  }
  
  const API_BASE = 'http://localhost:5000/api/v1';
  
  try {
    // 1. Get test types
    console.log('\n📋 Step 1: Fetching test types...');
    const testTypesRes = await fetch(`${API_BASE}/test-types`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const testTypes = await testTypesRes.json();
    console.log('   Test types:', testTypes.data?.slice(0, 3).map(t => ({ id: t.id, name: t.name })));
    
    // Find Lipid test
    const lipidTest = testTypes.data?.find(t => t.name.toLowerCase().includes('lipid'));
    if (!lipidTest) {
      console.warn('⚠️  No Lipid test found. Please create one first.');
      return;
    }
    
    console.log('   ✅ Found Lipid Test:', lipidTest.name, '(ID:', lipidTest.id + ')');
    
    // 2. Check inventory requirements for Lipid test
    console.log('\n📦 Step 2: Checking inventory requirements...');
    const reqRes = await fetch(`${API_BASE}/inventory/test-requirements/${lipidTest.id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const reqData = await reqRes.json();
    console.log('   Requirements:', reqData);
    
    if (!reqData.data || reqData.data.length === 0) {
      console.warn('⚠️  No inventory requirements set for Lipid test!');
      console.log('   👉 You need to:');
      console.log('      1. Edit Lipid test');
      console.log('      2. Click "+ Add Chemical"');
      console.log('      3. Select sulphate');
      console.log('      4. Enter quantity: 50');
      console.log('      5. Save');
      return;
    }
    
    console.log('   ✅ Found', reqData.data.length, 'requirement(s):');
    reqData.data.forEach(req => {
      console.log(`      - ${req.itemName}: ${req.quantityPerTest} ${req.currentStock}/${req.minimumStock} ${req.unit}`);
    });
    
    // 3. Validate inventory
    console.log('\n✓ Step 3: Validating inventory availability...');
    const valRes = await fetch(`${API_BASE}/inventory/validate-test/${lipidTest.id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const valData = await valRes.json();
    console.log('   Validation:', valData.data);
    
    if (valData.data.sufficient) {
      console.log('   ✅ Sufficient inventory to perform test');
    } else {
      console.log('   ❌ Insufficient inventory!');
      valData.data.insufficientItems?.forEach(item => {
        console.log(`      - ${item.itemName}: Need ${item.required}${item.unit}, Have ${item.available}${item.unit}`);
      });
    }
    
    // 4. Find a patient test
    console.log('\n🔍 Step 4: Finding patient tests...');
    const testsRes = await fetch(`${API_BASE}/patient-tests`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const testsData = await testsRes.json();
    const lipidPatientTest = testsData.data?.items?.find(t => 
      t.testTypeId === lipidTest.id && t.status === 'PROCESSING'
    );
    
    if (!lipidPatientTest) {
      console.warn('⚠️  No PROCESSING Lipid test found.');
      console.log('   👉 Create a patient test with Lipid test type and set status to PROCESSING');
      return;
    }
    
    console.log('   ✅ Found patient test:', lipidPatientTest.id);
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ Setup is correct! Inventory deduction should work.');
    console.log('\n📝 Next steps:');
    console.log('   1. Go to Technician portal');
    console.log('   2. Find test ID:', lipidPatientTest.id);
    console.log('   3. Enter results');
    console.log('   4. Check backend console for deduction logs');
    console.log('   5. Verify inventory decreased');
    
  } catch (error) {
    console.error('❌ Error during test:', error);
    console.error('   Make sure backend is running on http://localhost:5000');
  }
})();
