import {topics,video} from './topics.ts'
export const languages=['C++','Java','Python','JavaScript'] as const
export const spoken=['English','Hindi','Hinglish'] as const
export const tracks=['Campus placements','Interview revision','Competitive programming','Learn from scratch'] as const
export const trackOrder=[[0,1,2,3,4,5,6,7,8,9],[0,1,2,3,4,5,6,8,7,9],[0,1,4,3,9,2,5,6,7,8],[0,1,3,2,4,5,6,7,8,9]]
const cpp=[
'int total = 0;\nfor (int x : {1, 2, 3}) {\n    total += x;\n}\ncout << total;',
'vector<int> a{4, 2, 7};\ncout << *max_element(a.begin(), a.end());',
'unordered_map<char, int> count;\nfor (char ch : string("aba")) ++count[ch];\ncout << count[\'a\'] << " " << count[\'b\'];',
'vector<int> a{1, 3, 6};\nint l = 0, r = a.size() - 1;\nwhile (l < r) {\n    int sum = a[l] + a[r];\n    if (sum == 9) break;\n    if (sum < 9) ++l; else --r;\n}\ncout << l << " " << r;',
'vector<int> a{2, 4, 7};\nauto i = lower_bound(a.begin(), a.end(), 5);\ncout << i - a.begin();',
'stack<int> values;\nvalues.push(2);\nvalues.push(5);\ncout << values.top();\nvalues.pop();',
'vector<vector<int>> tree{{1,2},{},{}};\nfunction<int(int)> height = [&](int v) {\n    int h = 0;\n    for (int w : tree[v]) h = max(h, height(w));\n    return 1 + h;\n};\ncout << height(0);',
'vector<vector<int>> graph{{1},{0}};\nset<int> seen;\nfunction<void(int)> dfs = [&](int v) {\n    if (!seen.insert(v).second) return;\n    for (int w : graph[v]) dfs(w);\n};\ndfs(0);\ncout << seen.size();',
'int a = 1, b = 1;\nfor (int i = 2; i <= 3; ++i) {\n    int next = a + b;\n    a = b;\n    b = next;\n}\ncout << b;',
'vector<int> costs{5,1,3};\nsort(costs.begin(), costs.end());\ncout << costs[0] + costs[1];'
]
const java=[
'int total = 0;\nfor (int x : new int[]{1, 2, 3}) {\n    total += x;\n}\nSystem.out.println(total);',
'int[] a = {4, 2, 7};\nSystem.out.println(Arrays.stream(a).max().getAsInt());',
'Map<Character,Integer> counts = new HashMap<>();\nfor (char ch : "aba".toCharArray()) counts.merge(ch, 1, Integer::sum);\nSystem.out.println(counts.get(\'a\') + " " + counts.get(\'b\'));',
'int[] a = {1, 3, 6};\nint l = 0, r = a.length - 1;\nwhile (l < r) {\n    int sum = a[l] + a[r];\n    if (sum == 9) break;\n    if (sum < 9) ++l; else --r;\n}\nSystem.out.println(l + " " + r);',
'int[] a = {2,4,7};\nint i = Arrays.binarySearch(a, 5);\nSystem.out.println(i < 0 ? -i - 1 : i);',
'Deque<Integer> stack = new ArrayDeque<>();\nstack.push(2);\nstack.push(5);\nSystem.out.println(stack.pop());',
'int[][] tree = {{1,2},{},{}};\nclass Tree {\n    int height(int v) {\n        int h = 0;\n        for (int w : tree[v]) h = Math.max(h, height(w));\n        return 1 + h;\n    }\n}\nSystem.out.println(new Tree().height(0));',
'int[][] graph = {{1},{0}};\nSet<Integer> seen = new HashSet<>();\nDeque<Integer> q = new ArrayDeque<>();\nq.push(0);\nwhile (!q.isEmpty()) {\n    int v = q.pop();\n    if (seen.add(v)) for (int w : graph[v]) q.push(w);\n}\nSystem.out.println(seen.size());',
'int a = 1, b = 1;\nfor (int i = 2; i <= 3; ++i) {\n    int next = a + b;\n    a = b;\n    b = next;\n}\nSystem.out.println(b);',
'int[] costs = {5,1,3};\nArrays.sort(costs);\nSystem.out.println(costs[0] + costs[1]);'
]
const headers=['iostream','vector','unordered_map','algorithm','stack','functional','set','string']
const indent=(s,n)=>s.split('\n').map(line=>' '.repeat(n)+line).join('\n')
export function sample(i,lang){
 if(lang==='C++')return headers.filter((_,j)=>[[0],[0,1,3],[0,2,7],[0,1],[0,1,3],[0,4],[0,1,3,5],[0,1,5,6],[0],[0,1,3]][i].includes(j)).map(h=>'#include <'+h+'>').join('\n')+'\nusing namespace std;\n\nint main() {\n'+indent(cpp[i],4)+'\n    return 0;\n}'
 if(lang==='Java')return 'import java.util.*;\n\nclass Main {\n    public static void main(String[] args) {\n'+indent(java[i],8)+'\n    }\n}'
 return topics[i][lang==='Python'?5:6]
}
export const runHelp={'C++':'Save as main.cpp. Run g++ -std=c++17 main.cpp -o main, then run the main executable. The loop adds each number to total and cout prints 6.',Java:'Save as Main.java. Run javac Main.java, then java Main. The loop adds each number to total and println prints 6.',Python:'Save as main.py and run python main.py. The range ends just before 4, so the sum is 6.',JavaScript:'Save as main.js and run node main.js. The accumulator starts at zero and grows to 6.'}

const english=['vLnPwxZdW4Y','eIrMbAQSU34','kqtD5dpn9C8','W6NZfCO5SIk']
const intro=['z9bZufPHFLU','UmnCZ7-9yDY','UrsmFxEIp5k','hKB-YGF14SY']
const hindi=['','6e6yKtr2VGI','AV36hu5TFRQ','3-mXnTOw-Ys','TbbSJrY5GqQ','rjEASDmACVw','tnrXbHeuYiA','2oXUetonhUg','0BhhiQGDbEA','v0eQ4nXJjsk']
const mixed=['','8wmn7k1TTcI','KDZ_IXvpMG4','rjP83yyzwRY','TbbSJrY5GqQ','_6COl6V6mng','_jKa4gycZTw','EaK6aslcC5g','nqowUJzG-iM','sq_cXYjSglQ']
export function lesson(i,c){
 const k=languages.indexOf(c.lang)
 const en=i?video(i,c.lang):english[k]
 const hi=i?hindi[i]:intro[k],mix=i?mixed[i]:intro[k]
 const primary=c.spoken==='Hindi'?hi:c.spoken==='Hinglish'?mix:en
 return {id:primary,backup:primary===en?mix:en,backupLabel:primary===en?'Hindi / English mix':'English',label:primary===en?'English':c.spoken==='Hindi'&&hi!==mix?'Hindi with technical English':'Hindi / English mix'}
}
