/* Ayrshire College data platform demo · synthetic data and presenter content.
   Everything here is illustrative. Edit records, exceptions, gates, options and tour steps here;
   behaviour lives in app.js. Loaded with a plain <script> tag before app.js. */
const domains={
 student:{title:'Student records to learner insight',label:'Student / learner data',systems:'Student Records · Funding · VLE · Course catalogue',model:'Trusted Learner Data Model',owner:'Learner Data Steward',stages:['SOURCE SYSTEM','DATA INGESTION','RAW LANDING','VALIDATION','DATA PROCESSING','CERTIFIED DATA','DASHBOARD'],detail:['Student Records, funding, VLE and course data are separate source systems.','Approved, read-only extraction is simulated; no live connection is present.','Original fields and source values are preserved in a raw landing layer.','Completeness, validity, accuracy, consistency, uniqueness and timeliness rules run.','Course codes and dates are standardised; records are reconciled across sources.','Validated learner records feed a common, certified semantic model.','Certified enrolment, attendance, funding and completion reporting.'],fields:[['Learner ID','Learner_ID'],['Scottish Candidate No.','Scottish_Candidate_No'],['Course code','Course_Code'],['Enrolment date','Enrolment_Date'],['Withdrawal date','Withdraw_Date'],['Completion date','Complete_Date'],['Attendance','Attendance_Pct'],['Funding eligibility','Funding_Eligible'],['Credits','Credits_Awarded'],['Learning outcomes','Learning_Outcome']],raw:['Learner_ID','Scottish_Candidate_No','Course_Code','Enrol_Date','Withdraw_Date','Complete_Date','Attendance','Funding_Eligible','Credits','Learning_Outcome'],final:['learner_id','scottish_candidate_no','course_code','enrolment_date','withdrawal_date','completion_date','attendance_pct','funding_eligible','credits_awarded','learning_outcome'],chart:[58,74,68,90,100,88],chartLabels:['Aug','Sep','Oct','Nov','Dec','Jan'],outputs:['Enrolment trends','Attendance overview','Course-level insights','Funding & credits validation','Withdrawal & completion reporting'],deliver:['Trusted Learner Data Model','Enrolment & attendance reporting','Funding & credit validation','SFC support datasets','Certified learner reporting'],
   /* one object per sample record: label, raw row, before text, curated text */
   samples:[
    {label:'L-2041 · HNC-BUS',row:['L-2041','900000001','HNC-BUS','2026-08-18','—','—','91','Yes','120','Achieved'],before:'L-2041 | HNC-BUS | 2026-08-18 | 91% | Yes',after:'L-2041 | HNC-BUS | 2026-08-18 | 91% | Eligible'},
    {label:'L-2042 · HNC BUS · missing date',row:['L-2042','900000002','HNC BUS','—','—','—','108','Yes','90','In progress'],before:'L-2042 | HNC BUS | NULL | 108% | Yes',after:'L-2042 | HNC-BUS | [R-L01|missing date] | [R-L02|108%]'},
    {label:'L-2042 · HNC-BUS · duplicate',row:['L-2042','900000002','HNC-BUS','2026-08-22','—','—','76','Yes','60','In progress'],before:'L-2042 | HNC-BUS | 2026-08-22 | 76% | Yes',after:'L-2042 | HNC-BUS | 2026-08-22 | 76% | Eligible'},
    {label:'L-2044 · HND-IT',row:['L-2044','900000004','HND-IT','2026-08-20','—','—','84','No','—','Pending'],before:'L-2044 | HND-IT | 2026-08-20 | 84% | No',after:'L-2044 | HND-IT | 2026-08-20 | 84% | Not eligible'}
   ]},
 finance:{title:'Finance ledger to management insight',label:'Finance',systems:'Finance System · Finance Ledger · Cost-centre reference',model:'Curated Finance Data Model',owner:'Finance Data Steward',stages:['SOURCE SYSTEM','DATA INGESTION','RAW LANDING','VALIDATION','DATA PROCESSING','CERTIFIED DATA','DASHBOARD'],detail:['Finance ledger is authoritative for budget and actual values.','Approved, read-only extraction of ledger and reference data is simulated.','Raw ledger rows and source references are retained without overwriting.','Period, account, cost-centre, duplicate and required-budget rules run.','Source totals are compared with curated totals; variances are surfaced.','Validated records feed the common, governed Finance Data Model.','Budget versus actual, period and cost-centre management reporting.'],fields:[['Cost centre','Cost_Centre'],['Financial period','Period'],['Budget','Budget_Amt'],['Actual','Actual_Amt'],['Transaction ref.','Txn_Ref'],['Account code','Account_Code']],raw:['Cost_Centre','Period','Budget_Amt','Actual_Amt','Txn_Ref','Account_Code'],final:['cost_centre','financial_period','budget_amount','actual_amount','transaction_reference','account_code'],chart:[70,62,82,75,94,87],chartLabels:['P03','P04','P05','P06','P07','P08'],outputs:['Budget versus actual','Cost-centre reporting','Financial period comparisons','Reconciliation status','Data-quality exceptions'],deliver:['Curated Finance Data Model','Budget & actuals reconciliation','Cost-centre reporting','Trusted financial reporting'],
   /* one object per sample record: label, raw row, before text, curated text */
   samples:[
    {label:'CC-110 · 2026-P08',row:['CC-110','2026-P08','£125,000','£119,420','TX-88301','6100'],before:'CC-110 | 2026-P08 | £125,000 | £119,420 | TX-88301',after:'CC-110 | 2026-P08 | £125,000 | £119,420 | TX-88301'},
    {label:'CC-210 · missing budget',row:['CC-210','2026-P08','—','£42,100','TX-88302','6200'],before:'CC-210 | 2026-P08 | NULL | £42,100 | TX-88302',after:'CC-210 | 2026-P08 | [R-F01|missing budget] | £42,100 | TX-88302'},
    {label:'CC-21O · invalid period',row:['CC-21O','2026-13','£54,000','£49,800','TX-88303','6200'],before:'CC-21O | 2026-13 | £54,000 | £49,800 | TX-88303',after:'CC-21O | [R-F03|2026-13] | £54,000 | £49,800 | TX-88303'},
    {label:'CC-310 · duplicate ref',row:['CC-310','2026-P08','£63,500','£63,500','TX-88301','6300'],before:'CC-310 | 2026-P08 | £63,500 | £63,500 | TX-88301',after:'CC-310 | 2026-P08 | £63,500 | £63,500 | [R-F04|TX-88301]'}
   ]},
 hr:{title:'Workforce records to trusted headcount',label:'HR / workforce',systems:'HR System · Organisation reference · Headcount register',model:'Curated Workforce Data Model',owner:'Workforce Data Steward',stages:['SOURCE SYSTEM','DATA INGESTION','RAW LANDING','VALIDATION','DATA PROCESSING','CERTIFIED DATA','DASHBOARD'],detail:['HR system and approved organisation references supply workforce records.','Least-privilege extraction is simulated using approved service identity.','Source workforce records are preserved; only minimum fields are shown.','Required fields, identifiers, department codes and effective dates are checked.','Employment statuses and department labels are mapped to common definitions.','Validated, access-controlled data feeds aggregate workforce reporting.','Department headcount and effective-date reporting with reconciliation.'],fields:[['Staff ID','Staff_ID'],['Department','Dept_Code'],['Status','Emp_Status'],['Effective date','Effective_Date'],['Org unit','Org_Unit'],['Headcount ref.','HC_Ref']],raw:['Staff_ID','Dept_Code','Emp_Status','Effective_Date','Org_Unit','HC_Ref'],final:['staff_id','department','employment_status','effective_date','organisational_unit','headcount_reference'],chart:[66,71,68,79,83,86],chartLabels:['Aug','Sep','Oct','Nov','Dec','Jan'],outputs:['Aggregate headcount','Department-level reporting','Effective-date comparisons','Headcount reconciliation','Workforce trends'],deliver:['Curated Workforce Data Model','Headcount validation','Department workforce reporting','Trusted HR information'],
   /* one object per sample record: label, raw row, before text, curated text */
   samples:[
    {label:'S-4102 · FIN · Active',row:['S-4102','FIN','Active','2026-08-01','OU-10','HC-801'],before:'S-4102 | FIN | Active | 2026-08-01 | OU-10',after:'S-4102 | Finance | Active | 2026-08-01 | HC-801'},
    {label:'S-4103 · STUD-SERV · On leave',row:['S-4103','STUD-SERV','On leave','2026-08-12','OU-12','HC-802'],before:'S-4103 | STUD-SERV | On leave | 2026-08-12 | OU-12',after:'S-4103 | Student Services | On leave | 2026-08-12 | HC-802'},
    {label:'S-4103 · STUD-SERV · duplicate',row:['S-4103','STUD-SERV','On Leave','2026-08-12','OU-12','HC-802'],before:'S-4103 | STUD-SERV | On Leave | 2026-08-12 | OU-12',after:'S-4103 | Student Services | On leave (standardised) | 2026-08-12 | HC-802'},
    {label:'S-4105 · DPT-XX · Active',row:['S-4105','DPT-XX','Active','—','OU-21','—'],before:'S-4105 | DPT-XX | Active | NULL | OU-21',after:'S-4105 | [R-H02|unknown dept] | Active | [R-H01|missing date] | —'}
   ]}
};
const exceptions=[
 {id:'DQ-1001',domain:'Student',sys:'Student Records',ref:'L-2042',issue:'Missing field',rule:'Enrolment date is required for Tier 1 learner record',sev:'Critical',steward:'Learner Data Steward',status:'Quarantined',action:'Confirm source enrolment date; reload and reconcile',reason:'Enrolment date is null. Downstream enrolment and funding output is affected.',dataset:'Learner Data Model · Enrolment & SFC support',history:['09:12 · Detected by required-field rule','09:14 · Tier 1 record quarantined','09:18 · Assigned to Learner Data Steward'],record:'Learner_ID: L-2042\nCourse_Code: HNC BUS\nEnrol_Date: NULL\nAttendance: 108\nFunding_Eligible: Yes'},
 {id:'DQ-1002',domain:'Student',sys:'Student Records + VLE',ref:'L-2042',issue:'Duplicate record',rule:'Learner_ID must be unique in current enrolment (Tier 1 · zero tolerance for duplicate learners)',sev:'Critical',steward:'Learner Data Steward',status:'Quarantined',action:'Compare source timestamps; retain authoritative record',reason:'Two source rows share the same learner identifier and course. Tier 1 rules allow no duplicate learner records.',dataset:'Learner Data Model · Enrolment & SFC support',history:['09:12 · Duplicate key detected','09:14 · Tier 1 record quarantined','09:20 · Assigned to Learner Data Steward'],record:'Learner_ID: L-2042\nCourse_Code: HNC-BUS\nEnrol_Date: 2026-08-22\nVLE match: Not found'},
 {id:'DQ-1003',domain:'Student',sys:'VLE',ref:'L-2044',issue:'Unmatched record',rule:'Learner key must reconcile across Student Records and VLE',sev:'Medium',steward:'Learner Data Steward',status:'Open',action:'Confirm cross-system key mapping with source owner',reason:'VLE record has no matching learner key in the current Student Records extract.',dataset:'Learner Data Model · Course engagement',history:['09:15 · Cross-system mismatch detected'],record:'VLE_ID: V-77104\nLearner_ID: L-2044\nCourse_Code: HND-IT\nStudent Records match: None'},
 {id:'DQ-2001',domain:'Finance',sys:'Finance Ledger',ref:'CC-210',issue:'Missing record',rule:'Each active cost centre must have a budget per period',sev:'Critical',steward:'Finance Data Steward',status:'Quarantined',action:'Request approved budget entry from Finance owner',reason:'An actual transaction exists but the expected budget record is absent.',dataset:'Finance Data Model · Budget versus actual',history:['09:02 · Budget coverage rule failed','09:04 · Dependent report held','09:10 · Assigned to Finance Data Steward'],record:'Cost_Centre: CC-210\nPeriod: 2026-P08\nBudget_Amt: NULL\nActual_Amt: £42,100\nTxn_Ref: TX-88302'},
 {id:'DQ-2002',domain:'Finance',sys:'Finance Ledger',ref:'CC-21O',issue:'Unmatched record',rule:'Cost centre must exist in approved reference catalogue',sev:'High',steward:'Finance Data Steward',status:'Open',action:'Validate source code; map only after owner approval',reason:'Letter O is used where the reference catalogue expects zero; no silent correction is made.',dataset:'Finance Data Model · Cost-centre reporting',history:['09:09 · Reference lookup failed'],record:'Cost_Centre: CC-21O\nPeriod: 2026-13\nBudget_Amt: £54,000\nActual_Amt: £49,800'},
 {id:'DQ-2003',domain:'Finance',sys:'Finance Ledger',ref:'TX-88301',issue:'Duplicate record',rule:'Transaction reference must be unique within ledger',sev:'High',steward:'Finance Data Steward',status:'Under review',action:'Compare ledger line IDs and preserve source trail',reason:'The same transaction reference appears against separate cost centres.',dataset:'Finance Data Model · Actual totals',history:['09:11 · Duplicate reference detected','09:16 · Assigned to Finance Data Steward'],record:'Txn_Ref: TX-88301\nCost_Centre: CC-110 / CC-310\nAccount_Code: 6100 / 6300'},
 {id:'DQ-3001',domain:'HR',sys:'HR System',ref:'S-4105',issue:'Missing field',rule:'Effective date and approved department are required',sev:'Critical',steward:'Workforce Data Steward',status:'Quarantined',action:'Confirm effective date and department with HR owner',reason:'Record has no effective date and department code is not in the approved catalogue.',dataset:'Workforce Model · Headcount validation',history:['09:05 · Required-field and reference rules failed','09:07 · Aggregate output held','09:11 · Assigned to Workforce Data Steward'],record:'Staff_ID: S-4105\nDept_Code: DPT-XX\nEmp_Status: Active\nEffective_Date: NULL\nOrg_Unit: OU-21'},
 {id:'DQ-3002',domain:'HR',sys:'HR System',ref:'S-4103',issue:'Duplicate record',rule:'Staff identifier must be unique per effective date',sev:'High',steward:'Workforce Data Steward',status:'Under review',action:'Compare effective dates; reconcile with HR owner',reason:'Two records share an identifier and effective date but use inconsistent status casing.',dataset:'Workforce Model · Department headcount',history:['09:17 · Duplicate identifier detected'],record:'Staff_ID: S-4103\nDept_Code: STUD-SERV\nEmp_Status: On leave / On Leave\nEffective_Date: 2026-08-12'},
 {id:'DQ-3003',domain:'HR',sys:'HR System + Register',ref:'OU-21',issue:'Unmatched record',rule:'Source headcount must reconcile to approved register',sev:'Medium',steward:'Workforce Data Steward',status:'Open',action:'Review expected headcount reference with HR owner',reason:'Department-level count differs from the approved headcount reference by one.',dataset:'Workforce Model · Headcount reconciliation',history:['09:20 · Aggregate reconciliation variance flagged'],record:'Organisational_Unit: OU-21\nSource_count: 14\nRegister_count: 15\nVariance: -1'},
 {id:'DQ-1004',domain:'Student',sys:'Student Records',ref:'L-2042',issue:'Invalid value',rule:'Attendance must be a percentage from 0 to 100',sev:'Critical',steward:'Learner Data Steward',status:'Quarantined',action:'Confirm attendance value with source owner before reprocessing',reason:'Attendance value 108 is present but outside the allowed range; this is invalid data, not missing data.',dataset:'Learner Data Model · Attendance reporting',history:['09:12 · Range validation failed','09:14 · Tier 1 record quarantined'],record:'Learner_ID: L-2042\nAttendance: 108\nExpected range: 0–100'},
 {id:'DQ-2004',domain:'Finance',sys:'Finance Ledger',ref:'2026-13',issue:'Invalid value',rule:'Financial period must exist in the approved fiscal calendar',sev:'High',steward:'Finance Data Steward',status:'Open',action:'Validate period against the approved fiscal calendar',reason:'Period 2026-13 is supplied but absent from the calendar reference.',dataset:'Finance Data Model · Period comparison',history:['09:09 · Period reference validation failed'],record:'Period: 2026-13\nAccount_Code: 6200\nCalendar match: None'},
 {id:'DQ-3004',domain:'HR',sys:'HR System',ref:'DPT-XX',issue:'Invalid value',rule:'Department code must exist in the approved organisation catalogue',sev:'High',steward:'Workforce Data Steward',status:'Open',action:'Confirm the valid department code with the HR owner',reason:'Department code is supplied but not present in the approved catalogue.',dataset:'Workforce Model · Department reporting',history:['09:05 · Department reference validation failed'],record:'Staff_ID: S-4105\nDept_Code: DPT-XX\nApproved catalogue match: None'}
];
/* ---------- College Intelligence Platform data (synthetic) ----------
   Everything below is invented for the demonstration. Campus figures are derived first
   (College totals × campus share, or campus-level values); College-wide figures are always
   the sum of the three campuses, so campus and College totals reconcile.
   Money is in £ thousands. The current year runs to the end of November (4 months). */
const college={
 currentYear:'2026/27',asAt:'10 December 2026',
 lastRefresh:'10 Dec 2026, 02:00',refreshDay:10,
 years:['2026/27','2025/26','2024/25'],
 monthsToDate:{'2026/27':4,'2025/26':11,'2024/25':11},
 months:['Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun'],
 campuses:['Ayr','Kilmarnock','Kilwinning'],
 campusShare:{
  '2026/27':{Ayr:.46,Kilmarnock:.37,Kilwinning:.17},
  '2025/26':{Ayr:.455,Kilmarnock:.372,Kilwinning:.173},
  '2024/25':{Ayr:.45,Kilmarnock:.375,Kilwinning:.175}},
 campusRateAdj:{Ayr:.4,Kilmarnock:-.2,Kilwinning:-1.3},
 /* College-wide active learners by month (split across campuses by share) */
 learnerTotals:{
  '2026/27':[2080,8390,8560,8510],
  '2025/26':[2010,8240,8420,8380,8300,8180,8110,8020,7930,7820,7360],
  '2024/25':[1920,8010,8190,8150,8080,7950,7880,7790,7700,7590,7150]},
 areas:['Business','Computing','Engineering','Health & Care','Creative Industries','Construction','Hospitality'],
 areaMix:[.17,.13,.15,.19,.12,.13,.11],
 /* Retention: in-year to date for the current year, full year for closed years */
 retentionBase:{
  '2026/27':[95.1,93.2,94.6,95.8,92.4,93.9,91.6],
  '2025/26':[88.1,84.2,86.9,89.4,82.7,85.8,81.9],
  '2024/25':[86.9,83.5,85.7,88.8,83.9,84.1,80.6]},
 retentionTarget:{'2026/27':92,'2025/26':85,'2024/25':85},
 attendanceBase:{
  '2026/27':[90.1,89.4,87.6,86.2],
  '2025/26':[90.4,89.0,87.9,86.8,85.1,86.5,86.0,85.2,84.6,83.9,82.8],
  '2024/25':[89.8,88.6,87.4,86.1,84.6,85.9,85.4,84.7,84.0,83.2,82.1]},
 areaAttAdj:[.6,-1.2,.4,1.1,-2.1,-.4,-3.0],
 /* Local differences that drive the example alerts */
 overrides:{'Kilwinning|Hospitality':{att:-7.4,ret:-1.5},'Kilmarnock|Computing':{att:-5.5}},
 creditsTarget:{'2026/27':172000,'2025/26':168500,'2024/25':165200},
 creditsPct:{
  '2026/27':{Ayr:99.1,Kilmarnock:97.4,Kilwinning:93.8},
  '2025/26':{Ayr:98.6,Kilmarnock:97.2,Kilwinning:95.9},
  '2024/25':{Ayr:97.4,Kilmarnock:95.6,Kilwinning:94.1}},
 riskRate:{Ayr:.052,Kilmarnock:.061,Kilwinning:.083},
 directorates:['Curriculum','Student Services','Estates','IT & Digital','Corporate'],
 budgetAnnual:{
  '2026/27':[39600,9900,8000,5400,6200],
  '2025/26':[38400,9600,7800,5200,6100],
  '2024/25':[37200,9300,7600,4900,6000]},
 /* Actual spend ÷ profiled budget, by campus and directorate */
 spendRate:{
  '2026/27':{Ayr:[.98,1.01,.97,.96,.95],Kilmarnock:[.99,.97,1.03,.98,.96],Kilwinning:[1.01,1.05,1.06,.97,.98]},
  '2025/26':{Ayr:[.985,1.02,.94,.97,.965],Kilmarnock:[.99,1.02,.955,.972,.966],Kilwinning:[.992,1.035,.97,.975,.968]},
  '2024/25':{Ayr:[.99,1.01,1.01,.98,.975],Kilmarnock:[.996,1.012,1.02,.984,.98],Kilwinning:[1,1.02,1.025,.985,.98]}},
 /* Budget lines for the current year: annual allocation and spend to date */
 budgetLines:[
  {line:'Supply and cover staff',owner:'Head of HR',alloc:{Ayr:420,Kilmarnock:340,Kilwinning:160},spent:{Ayr:298,Kilmarnock:318,Kilwinning:121},persona:['management','staff']},
  {line:'Reactive maintenance',owner:'Head of Estates',alloc:{Ayr:310,Kilmarnock:260,Kilwinning:120},spent:{Ayr:171,Kilmarnock:149,Kilwinning:125},persona:['management','staff']},
  {line:'Learner support funds',owner:'Student Services Manager',alloc:{Ayr:900,Kilmarnock:740,Kilwinning:330},spent:{Ayr:540,Kilmarnock:461,Kilwinning:301},persona:['management']},
  {line:'Exam and registration fees',owner:'Head of Curriculum',alloc:{Ayr:520,Kilmarnock:410,Kilwinning:190},spent:{Ayr:401,Kilmarnock:288,Kilwinning:131},persona:['management']},
  {line:'Teaching consumables',owner:'Head of Curriculum',alloc:{Ayr:260,Kilmarnock:210,Kilwinning:95},spent:{Ayr:118,Kilmarnock:102,Kilwinning:49},persona:['management']},
  {line:'IT equipment',owner:'Head of IT & Digital',alloc:{Ayr:180,Kilmarnock:140,Kilwinning:60},spent:{Ayr:88,Kilmarnock:71,Kilwinning:31},persona:['management']}],
 functions:['Teaching','Learning support','Student services','Estates & facilities','IT & digital','Corporate'],
 staffTotals:{
  '2026/27':[618,150,97,88,55,123],
  '2025/26':[612,148,96,88,54,122],
  '2024/25':[598,141,92,90,51,118]},
 /* Share of each function's staff at [Ayr, Kilmarnock, Kilwinning] */
 staffSplit:[[.46,.37,.17],[.45,.38,.17],[.44,.38,.18],[.45,.36,.19],[.56,.33,.11],[.52,.38,.10]],
 /* Workforce Management (current year): availability today, vacancies, average weekly hours by function */
 availability:{Ayr:94.6,Kilmarnock:92.9,Kilwinning:88.4},
 vacancies:{Ayr:9,Kilmarnock:7,Kilwinning:5},
 workload:[[37.2,37.9,40.6],[34.6,35.1,36.2],[35.4,36.8,37.6],[37.1,37.4,38.2],[37.6,38.4,39.1],[34.8,35.2,35.9]],
 /* VLE: % of learners active each week (last 8 weeks), and assignment submissions by area [on time, late, missing] */
 vleWeeks:['13 Oct','20 Oct','27 Oct','3 Nov','10 Nov','17 Nov','24 Nov','1 Dec'],
 vle:{Ayr:[78,76,79,74,72,75,73,70],Kilmarnock:[74,73,75,71,69,70,68,66],Kilwinning:[70,69,71,66,63,64,61,58]},
 submissions:[[86,9,5],[78,12,10],[84,10,6],[89,7,4],[74,14,12],[80,11,9],[72,13,15]],
 subAdj:{Ayr:2,Kilmarnock:0,Kilwinning:-4},
 thresholds:{attendance:{monitor:80,action:75},retentionActionGap:2,credits:{monitor:95,action:92},budgetLine:{monitor:90,action:100},availability:{monitor:90,action:85},workload:{monitor:38.5,action:40},learnerAttendance:75},
 /* Lecturer view: one lecturer's classes and learners (names are invented) */
 classes:[{id:'HNC-BUS-A',name:'HNC Business · Group A',campus:'Ayr'},{id:'NC-COMP-B',name:'NC Computing · Group B',campus:'Kilmarnock'},{id:'HND-BUS-K',name:'HND Business · Group K',campus:'Kilwinning'}],
 /* [id, name, class, attendance, attendance last month, grade, grade last month, on time, late, missing, VLE logins in 4 weeks] */
 learners:[
  ['L-3101','Aisha K.','HNC-BUS-A',94,95,72,70,6,0,0,22],['L-3102','Callum R.','HNC-BUS-A',71,82,58,66,3,1,2,6],
  ['L-3103','Megan T.','HNC-BUS-A',88,90,64,74,5,1,0,11],['L-3104','Jamie D.','HNC-BUS-A',91,92,69,68,6,0,0,18],
  ['L-3105','Priya S.','HNC-BUS-A',96,94,81,79,6,0,0,25],['L-3106','Ross M.','HNC-BUS-A',83,85,61,63,4,1,1,9],
  ['L-3201','Ewan B.','NC-COMP-B',68,74,52,60,2,2,2,3],['L-3202','Sophie L.','NC-COMP-B',92,91,77,75,6,0,0,30],
  ['L-3203','Kyle W.','NC-COMP-B',86,88,63,65,5,0,1,14],['L-3204','Hannah G.','NC-COMP-B',79,84,57,66,4,1,1,5],
  ['L-3205','Liam F.','NC-COMP-B',90,89,70,71,6,0,0,20],['L-3206','Zara N.','NC-COMP-B',95,96,84,82,6,0,0,27],
  ['L-3301','Olivia P.','HND-BUS-K',74,79,60,63,4,1,1,7],['L-3302','Declan H.','HND-BUS-K',89,90,73,72,6,0,0,19],
  ['L-3303','Chloe A.','HND-BUS-K',85,87,66,67,5,1,0,12],['L-3304','Mohammed Y.','HND-BUS-K',93,92,78,77,6,0,0,24],
  ['L-3305','Erin C.','HND-BUS-K',81,83,59,61,3,1,2,8],['L-3306','Fraser J.','HND-BUS-K',90,91,71,70,6,0,0,21]],
 /* Business sign-offs (separate from data-quality fixes) */
 approvals:[
  {id:'APR-301',kind:'Recruitment',title:'Recruit two Engineering lecturers',campus:'Kilmarnock',dept:'Curriculum',value:'£96k a year',requestedBy:'Head of Engineering',approver:'Vice Principal, Finance & Resources',priority:'High',persona:['management']},
  {id:'APR-303',kind:'Budget virement',title:'Move £15k into Kilwinning reactive maintenance',campus:'Kilwinning',dept:'Estates',value:'£15k',requestedBy:'Head of Estates',approver:'Director of Finance',priority:'High',persona:['management'],effect:{line:'Reactive maintenance',campus:'Kilwinning',add:15}},
  {id:'APR-302',kind:'Expenditure',title:'Replace boiler controls at Kilwinning',campus:'Kilwinning',dept:'Estates',value:'£18.4k',requestedBy:'Estates Manager',approver:'Director of Finance',priority:'Medium',persona:['management']},
  {id:'APR-305',kind:'Overtime',title:'Weekend open-day cover (6 staff)',campus:'Kilmarnock',dept:'Student services',value:'48 hours',requestedBy:'Student Services Manager',approver:'Line manager',priority:'Medium',persona:['staff','management']},
  {id:'APR-304',kind:'Annual leave',title:'Three days’ leave for an Estates technician (18–22 Dec)',campus:'Ayr',dept:'Estates & facilities',value:'3 days',requestedBy:'Estates technician',approver:'Line manager',priority:'Low',persona:['staff']},
  {id:'APR-306',kind:'Assessment',title:'7-day extension for Callum R. (Unit 3 report)',campus:'Ayr',dept:'Business',value:'7 days',requestedBy:'Callum R.',approver:'Lecturer',priority:'Medium',persona:['lecturer']},
  {id:'APR-307',kind:'Timetable',title:'Move NC Computing Group B to a larger lab',campus:'Kilmarnock',dept:'Computing',value:'From 6 Jan',requestedBy:'Curriculum Manager, Computing',approver:'Lecturer',priority:'Low',persona:['lecturer']}],
 /* Administrative tasks and requests */
 tasks:[
  {id:'TSK-11',title:'Submit November timesheets for approval',campus:'Ayr',dept:'Corporate',due:'12 Dec',owner:'Member of staff',priority:'Medium',persona:['staff']},
  {id:'TSK-12',title:'Complete data protection refresher training',campus:'Kilmarnock',dept:'All staff',due:'19 Dec',owner:'Member of staff',priority:'Low',persona:['staff']},
  {id:'TSK-13',title:'Confirm cover for Kilwinning teaching absences next week',campus:'Kilwinning',dept:'Teaching',due:'11 Dec',owner:'Workforce Planning Officer',priority:'High',persona:['staff','management']},
  {id:'TSK-21',title:'Mark 9 overdue Unit 2 assignments',campus:'Ayr',dept:'Business',due:'13 Dec',owner:'Lecturer',priority:'Medium',persona:['lecturer']},
  {id:'TSK-22',title:'Update progress reviews before the January board',campus:'Kilmarnock',dept:'Computing',due:'18 Dec',owner:'Lecturer',priority:'Low',persona:['lecturer']}],
 requests:[
  {id:'REQ-114',type:'System access',title:'Access to the timetabling system',campus:'Ayr',with:'IT Service Desk',raised:'2 Dec',status:'In progress'},
  {id:'REQ-117',type:'Equipment',title:'Replacement laptop',campus:'Kilmarnock',with:'IT & Digital',raised:'4 Dec',status:'Awaiting stock'},
  {id:'REQ-121',type:'HR',title:'Update to contracted hours',campus:'Kilwinning',with:'HR Services',raised:'5 Dec',status:'With HR'},
  {id:'REQ-125',type:'Facilities',title:'Room heating fault, Block C',campus:'Kilwinning',with:'Estates helpdesk',raised:'8 Dec',status:'Engineer booked'}],
 owners:['Curriculum Manager','Head of Curriculum','Head of Funding & MIS','Director of Finance','Head of Estates','Head of HR','Line manager','Student Services Manager','Lecturer','Vice Principal, Finance & Resources'],
 /* Source systems feeding the platform: records per nightly load */
 /* College systems feeding the central data lake (system types are illustrative; real systems are confirmed in discovery) */
 sources:[
  {name:'Student Records',full:'Student Records system (MIS)',tech:'SQL database',method:'Nightly extract',provides:'Enrolment, attendance, retention and progression',area:'student',schedule:'Nightly',records:1284,gold:['Learners','Attendance','Retention','Progression'],feeds:['SFC FES returns','Board performance pack'],access:{management:'All campuses, all learners',lecturer:'Own classes only',staff:'Totals only, no learner detail'}},
  {name:'SFC',full:'Scottish Funding Council targets and returns',tech:'Secure file exchange (CSV)',method:'Weekly file',provides:'Funding targets and funded credits',area:'student',schedule:'Weekly',records:216,gold:['Credit targets','Funded credits'],feeds:['SFC FES returns','Funding forecast'],access:{management:'All campuses',lecturer:'No access',staff:'No access'}},
  {name:'VLE',full:'Virtual Learning Environment',tech:'PostgreSQL database',method:'Nightly extract',provides:'Learning engagement and assignment activity',area:'student',schedule:'Nightly',records:48210,gold:['Weekly activity','Assignment submissions'],feeds:['Teaching & learning reports','Education Scotland review'],access:{management:'Campus summaries',lecturer:'Own classes only',staff:'No access'}},
  {name:'Financial Systems',full:'Finance ledger and budgets',tech:'Finance database',method:'Nightly extract',provides:'Budgets, expenditure and financial performance',area:'finance',schedule:'Nightly',records:3917,gold:['Budgets','Actual spend','Budget lines'],feeds:['SFC financial forecast','Audit Scotland pack'],access:{management:'All campuses',lecturer:'No access',staff:'Own budget lines only'}},
  {name:'HR Systems',full:'HR and payroll records',tech:'SQL database',method:'Nightly extract',provides:'Employee records and contracts',area:'hr',schedule:'Nightly',records:342,gold:['Headcount','Contracts','Vacancies'],feeds:['Workforce return','Board people report'],access:{management:'All campuses, no pay detail',lecturer:'No access',staff:'Own team, no pay detail'}},
  {name:'Workforce Management',full:'Rostering and absence',tech:'Web API',method:'Nightly API call',provides:'Availability, workload and staffing',area:'hr',schedule:'Nightly',records:1106,gold:['Availability','Weekly hours'],feeds:['Cover planning','Workload reports'],access:{management:'All campuses',lecturer:'Own timetable',staff:'Own team'}},
  {name:'Other College Systems',full:'Timetabling, rooms, service desk and Excel trackers',tech:'Mixed: database and Excel',method:'Nightly + governed upload',provides:'Operational information',area:'other',schedule:'Nightly',records:2540,gold:['Room use','Requests'],feeds:['Estates reports','Service reports'],access:{management:'All campuses',lecturer:'Room bookings',staff:'Own requests'},monitor:'2 feeds still arrive as Excel uploads'}],
 /* "How many learners do we have?" today: three reports, three answers (illustrative) */
 todayAnswers:[
  {source:'Excel extract',from:'Exported from Student Records by hand',value:8601,why:['+29 duplicate learner records: the same learner enrolled twice','+12 withdrawals not yet recorded in Student Records']},
  {source:'QlikView dashboard',from:'Refreshed weekly by an SSIS package',value:8412,why:['−148 late enrolments since the last weekly refresh','Uses its own definition of an “active” learner']},
  {source:'Power BI report',from:'Rebuilt by hand before the SFC return',value:8560,why:['Correct, but only after two days of manual checks','Nobody can show how the number was produced']}],
 /* What profiling the sources found (synthetic). dq links a finding to the data-owner register. */
 findings:[
  {title:'Duplicate learner records',source:'Student Records + VLE',count:'29 learners',impact:'Learner numbers too high in Excel reports',req:'Q6 Data quality',dq:'DQ-1002'},
  {title:'Withdrawals recorded late',source:'Student Records',count:'12 learners, 19 days late on average',impact:'Retention and SFC returns overstated until corrected',req:'Q6 Data quality',dq:'DQ-1001'},
  {title:'Three definitions of an “active” learner',source:'QlikView, Power BI and Excel',count:'3 reports',impact:'Leaders see different learner numbers',req:'Q7 Reporting',fixed:'One agreed definition in the certified learner model'},
  {title:'VLE accounts not matched to a learner',source:'VLE',count:'64 accounts',impact:'Engagement under-reported for some classes',req:'Q3 Integration',dq:'DQ-1003'},
  {title:'Cost centres not in the approved list',source:'Financial Systems',count:'41 cost centres',impact:'Spend cannot be split by campus',req:'Q3 Integration',dq:'DQ-2002'},
  {title:'Staff records with an invalid department',source:'HR Systems',count:'6 staff',impact:'Headcount by function is wrong',req:'Q4 Governance',dq:'DQ-3004'},
  {title:'Undocumented data routes',source:'SSIS packages and C#/.NET routines',count:'23 routes',impact:'Any system change risks breaking a report',req:'Q3 Integration',fixed:'Catalogued, with lineage for every route'},
  {title:'Excel trackers outside any control',source:'Departments',count:'9 trackers',impact:'Figures change without an audit trail',req:'Q4 Governance',fixed:'7 moved into the platform; 2 now governed uploads'}],
 /* Before → after (targets, to be baselined in Stage 2). lowerIsBetter marks measures that should fall. */
 improvements:[
  {label:'Versions of the learner number',before:3,after:1,unit:'',lowerIsBetter:true,pain:'Conflicting figures'},
  {label:'Days to prepare the SFC return',before:10,after:2,unit:' days',lowerIsBetter:true,pain:'Manual corrections before returns'},
  {label:'Hours a month reconciling finance and student data',before:60,after:8,unit:' hrs',lowerIsBetter:true,pain:'Reconciling by hand'},
  {label:'Days between report refreshes',before:7,after:1,unit:' days',lowerIsBetter:true,pain:'Out-of-date reports'},
  {label:'Key figures traceable to source',before:0,after:100,unit:'%',pain:'No audit trail'}],
 /* Programme progress (synthetic) */
 progress:[
  {label:'College systems connected to the data lake',done:7,total:7,note:'2 Excel feeds still uploaded by hand'},
  {label:'Critical data elements covered by quality rules',done:42,total:50},
  {label:'Data owners named and trained',done:5,total:6},
  {label:'QlikView reports replaced by certified reports',done:18,total:32},
  {label:'Staff trained on the new dashboards',done:146,total:400}]
};
const walkthrough=[
 {title:'The same question, three answers',page:'problem',persona:'management',target:'#same-question',reveal:true,action:'Show why they disagree',previous:'A leader asks how many learners the College has.',current:'An Excel extract, a QlikView dashboard and a Power BI report each give a different number.',process:'Duplicates, late withdrawals, weekly refreshes and different definitions each move the figure.',next:'The pain points behind it.',say:'This is the College’s problem in one picture: conflicting figures, and reports people have stopped trusting.'},
 {title:'The College’s pain points',page:'problem',persona:'management',target:'#pains',previous:'Each report gives its own answer.',current:'Six pain points from the tender, each tagged with its tender requirement.',process:'Each one links to the part of the demo that answers it.',next:'See how the systems connect.',say:'These are the problems as we understand them from the tender. Discovery would confirm them. Now the answer.'},
 {title:'All systems, one data lake',page:'systems',persona:'management',target:'#hub',previous:'15–20 systems reached by separate routes.',current:'Student Records, SFC, VLE, Finance, HR, Workforce and other systems all feed one central data lake.',process:'Data lands raw (Bronze), is checked (Silver) and published as certified figures (Gold). Access is controlled by role and campus.',next:'See what leaders see.',say:'One copy of the data, checked once, so every report shows the same figure. Click any system to see what it sends and who can see it.'},
 {title:'The leadership view',page:'insights',persona:'management',target:'#kpis',previous:'Leaders waited for separate reports.',current:'Learners, retention, attendance, funded credits, spend and staff on one page, each labelled Certified.',process:'Tiles turn amber or red when a threshold is approached or crossed.',next:'Focus on one campus.',say:'This is what the Principal and senior team open every morning.'},
 {title:'Focus on Kilwinning',page:'insights',persona:'management',campus:'Kilwinning',target:'#alert-summary',previous:'The College-wide view hid local problems.',current:'With Kilwinning selected, every tile, chart, alert and action shows that campus only.',process:'Each alert shows the value, the threshold, the owner and the recommended action.',next:'See the lecturer’s view.',say:'Three campuses, one platform. Kilwinning’s critical alerts appear straight away.'},
 {title:'The lecturer’s view',page:'insights',persona:'lecturer',target:'#risk-list',previous:'Lecturers checked attendance, the VLE and grades separately.',current:'Their classes in one place, with the learners who need help this week.',process:'Below 75% attendance is Action required; falling grades or missing work is Monitor.',next:'See a member of staff’s view.',say:'Same data, different questions. The lecturer sees who to talk to, and why.'},
 {title:'A member of staff’s view',page:'insights',persona:'staff',target:'#workload',previous:'Workforce data sat in HR and rota systems few people could see.',current:'Headcount, availability, workload, tasks, requests and anything waiting for sign-off.',process:'Above 38.5 hours a week is Monitor; 40 or more is Action required.',next:'Open Actions & Approvals.',say:'The staff view answers operational questions: who is available, and what is waiting on me.'},
 {title:'Crossing a threshold, then sign-off',page:'actions',persona:'management',target:'#approvals',approve:'APR-303',action:'Approve the £15k transfer',previous:'Kilwinning reactive maintenance is over its allocation: Action required.',current:'A £15k budget transfer is waiting for the Director of Finance: Sign-off required.',process:'Approving it updates the allocation and the alert drops to Monitor.',next:'The overnight refresh.',say:'Business alerts and sign-offs live here, separate from data-quality checks.'},
 {title:'Run tonight’s refresh',page:'quality',persona:'management',target:'#refresh-panel',refresh:true,action:'Run overnight refresh',previous:'Dashboards show last night’s certified figures.',current:'New data arrives from every system and is checked against the quality rules.',process:'Any area with a critical failure is held, not published.',next:'See how held figures look.',say:'This replaces the manual checking before returns. Problems are caught every night.'},
 {title:'Held, not wrong',page:'insights',persona:'management',target:'#kpis',previous:'Bad data used to flow straight into reports.',current:'Held tiles keep yesterday’s certified value, labelled Held in grey.',process:'Nobody sees a wrong number, and everyone can see that newer data is waiting.',next:'The data owner fixes it.',say:'Held does not mean wrong. The dashboard never shows unchecked data.'},
 {title:'The data owner approves the fixes',page:'quality',persona:'management',target:'.quality-layout',resolve:['DQ-1001','DQ-1004','DQ-1002'],action:'Approve the learner data fixes',previous:'Three critical learner issues are held.',current:'The learner data owner reviews and approves each fix.',process:'Finance and staff stay held because their issues are still open.',next:'Run the next refresh.',say:'Clear ownership: each issue has a named owner, and fixes are made at source.'},
 {title:'Corrected figures are published',page:'quality',persona:'management',target:'#refresh-panel',refresh:true,action:'Run the next refresh',previous:'Learner figures were held.',current:'Learner figures are certified and published.',process:'Finance and staff stay held until their owners act.',next:'Trace a figure to its source.',say:'The same process runs every night.'},
 {title:'Trace any figure',page:'lineage',persona:'management',target:'#trace-panel',previous:'Nobody could say where a number came from.',current:'A figure is traced from the dashboard back to its system and load batch.',process:'Source, ingestion, validation, processing, certification and dashboard in one line.',next:'See the findings and improvements.',say:'Every number can be explained. That is what makes it trusted.'},
 {title:'Findings and improvements',page:'findings',persona:'management',target:'#improvements',previous:'The College’s pain points.',current:'Progress so far, what profiling found, and the improvement for each pain point.',process:'Findings fixed by data owners in this demo are already marked “Fixed at source”.',next:'The tour is complete. Reset the demo to start again.',say:'One version of each figure, returns in days not weeks, and every number traceable. That is the end result.'}
];
const qualityJourney={title:'Exceptions to trusted data',stages:['SOURCE SYSTEM','DETECT','TRIAGE & ASSIGN','INVESTIGATE','FIX','REPROCESS','RECONCILE & CLOSE'],detail:['Issues are identified from synthetic Student, Finance and HR source records.','Validation rules classify missing fields, missing records, duplicates and unmatched records.','Severity, data owner and downstream impact guide the steward assignment.','The source record, rule failure, lineage and remediation history are visible.','The data owner approves a correction; raw source values remain preserved.','The corrected synthetic record is loaded again through the domain rules.','Source-to-target checks pass before dependent outputs are released.']};
