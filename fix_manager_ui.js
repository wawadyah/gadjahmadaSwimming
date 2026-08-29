const fs = require('fs');
let file = 'app/(manager)/hasil-acara/page.tsx';
let c = fs.readFileSync(file, 'utf8');

const search = `{group.rows.map((row, rIdx) => {
                            const isTop3 = row.rank <= 3
                            return (
                              <tr key={rIdx} className={\`transition-colors \${isTop3 ? 'bg-[#FEF5ED]' : 'hover:bg-gray-50/50'}\`}>
                                <td className='py-3 px-6 text-center'>
                                  {isTop3 ? (
                                    <div className='w-7 h-7 bg-[#FAD7A1] text-[#D35400] rounded-full flex items-center justify-center text-xs font-black mx-auto'>
                                      {row.rank}
                                    </div>
                                  ) : (
                                    <span className='text-xs font-bold text-[#2ECC71]'>{row.rank}</span>
                                  )}
                                </td>
                                <td className='py-3 px-4 text-xs font-bold text-gray-800'>{row.nama}</td>
                                <td className='py-3 px-4 text-[11px] font-medium text-gray-500'>{row.institusi}</td>`;

const repl = `{(() => {
                            const isEstafet = (selectedCategoryMeta?.stroke?.toLowerCase().match(/estafet|4x|4 x/i) || selectedCategoryMeta?.name?.toLowerCase().match(/estafet|4x|4 x/i));
                            let displayRows = group.rows;
                            if (isEstafet) {
                               const uniqueLanes = new Map();
                               displayRows.forEach(r => {
                                  if (!uniqueLanes.has(r.waktu + '-' + r.institusi)) uniqueLanes.set(r.waktu + '-' + r.institusi, r);
                               });
                               displayRows = Array.from(uniqueLanes.values());
                               const counts = new Map();
                               displayRows.forEach(r => counts.set(r.institusi, (counts.get(r.institusi) || 0) + 1));
                               const currCounts = new Map();
                               displayRows.forEach(r => {
                                  if ((counts.get(r.institusi) || 0) > 1) {
                                     const idx = (currCounts.get(r.institusi) || 0) + 1;
                                     currCounts.set(r.institusi, idx);
                                     (r as any)._teamName = \`\${r.institusi} TIM-\${idx}\`;
                                  } else {
                                     (r as any)._teamName = r.institusi;
                                  }
                               });
                            }
                            return displayRows.map((row, rIdx) => {
                              const isTop3 = row.rank <= 3
                              const athleteName = (row as any)._teamName ? (row as any)._teamName : row.nama;
                              return (
                                <tr key={rIdx} className={\`transition-colors \${isTop3 ? 'bg-[#FEF5ED]' : 'hover:bg-gray-50/50'}\`}>
                                  <td className='py-3 px-6 text-center'>
                                    {isTop3 ? (
                                      <div className='w-7 h-7 bg-[#FAD7A1] text-[#D35400] rounded-full flex items-center justify-center text-xs font-black mx-auto'>
                                        {row.rank}
                                      </div>
                                    ) : (
                                      <span className='text-xs font-bold text-[#2ECC71]'>{row.rank}</span>
                                    )}
                                  </td>
                                  <td className='py-3 px-4 text-xs font-bold text-gray-800'>{athleteName}</td>
                                  <td className='py-3 px-4 text-[11px] font-medium text-gray-500'>{row.institusi}</td>`;

c = c.replace(search, repl);
c = c.replace("                            )\n                          })}\n                        </tbody>", "                            )\n                          })\n                        })()}\n                        </tbody>");

fs.writeFileSync(file, c, 'utf8');
console.log('Fixed manager UI!');
