const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'app', 'admin', 'hasil-acara', 'page.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. handleSaveEdits
const handleSaveRegex = /const promises = Object\.entries\(editTimes\)\.map\(\(\[id, time\]\) =>[\s\S]*?method: 'PATCH',/m;
const handleSaveNew = `const isEstafet = selectedCategoryMeta?.stroke?.toLowerCase().includes('estafet') || selectedCategoryMeta?.name?.toLowerCase().includes('estafet');
      let finalEditTimes = { ...editTimes };
      let finalEditStatuses = { ...editStatuses };

      if (isEstafet && detailData) {
        const repByLane = new Map<number, string>();
        detailData.sementara.forEach(r => {
           if (!repByLane.has(r.lintasan)) repByLane.set(r.lintasan, r.id);
        });
        
        detailData.sementara.forEach(r => {
           const repId = repByLane.get(r.lintasan);
           if (repId && repId !== r.id) {
              finalEditTimes[r.id] = finalEditTimes[repId];
              finalEditStatuses[r.id] = finalEditStatuses[repId];
           }
        });
      }

      const promises = Object.entries(finalEditTimes).map(([id, time]) => 
        fetchWithAuth(\`/api/admin/hasil-acara/result/\${id}\`, {
          method: 'PATCH',`;

content = content.replace(handleSaveRegex, handleSaveNew);

const finishTimeRegex = /finish_time: time,[\s\S]*?is_disqualified: editStatuses\[id\] === 'DQ',[\s\S]*?is_sparing: editStatuses\[id\] === 'SP',[\s\S]*?is_dns: editStatuses\[id\] === 'DNS'/m;
const finishTimeNew = `finish_time: time,
            is_disqualified: finalEditStatuses[id] === 'DQ',
            is_sparing: finalEditStatuses[id] === 'SP',
            is_dns: finalEditStatuses[id] === 'DNS'`;

content = content.replace(finishTimeRegex, finishTimeNew);

// 2. sementara render
const sementaraRegex = /\{detailData\.sementara\.slice\(\(sementaraPage - 1\) \* itemsPerSementaraPage, sementaraPage \* itemsPerSementaraPage\)\.map\(\(r, i\) => \([\s\S]*?<td className='py-3 px-4 text-xs font-bold text-gray-800'>\{r\.nama\}<\/td>/m;
const sementaraNew = `{(() => {
                            const isEstafet = selectedCategoryMeta?.stroke?.toLowerCase().includes('estafet') || selectedCategoryMeta?.name?.toLowerCase().includes('estafet');
                            let displayRows = detailData.sementara;
                            if (isEstafet) {
                               const uniqueLanes = new Map();
                               displayRows.forEach(r => {
                                  if (!uniqueLanes.has(r.lintasan)) uniqueLanes.set(r.lintasan, r);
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
                            return displayRows.slice((sementaraPage - 1) * itemsPerSementaraPage, sementaraPage * itemsPerSementaraPage).map((r, i) => {
                              const athleteName = (r as any)._teamName ? (r as any)._teamName : r.nama;
                              return (
                              <tr key={r.id} className='bg-white'>
                                <td className='py-3 px-4 text-center'>
                                   {renderMedal(r.rank, false)}
                                </td>
                                <td className='py-3 px-4 text-xs font-bold text-gray-800'>{athleteName}</td>`;
content = content.replace(sementaraRegex, sementaraNew);

// close it
const sementaraCloseRegex = /<option value="DNS">DNS<\/option>\s*<\/select>\s*<\/>\s*\)\s*:\s*\([\s\S]*?\{r\.is_disqualified \? 'DSQ' : r\.is_sparing \? 'SP' : r\.waktu\}\s*<\/div>\s*\)\}\s*<\/div>\s*<\/td>\s*<\/tr>\s*\)\)\}/m;

const sementaraCloseNew = `<option value="DNS">DNS</option>
                                        </select>
                                      </>
                                    ) : (
                                      <div className='font-mono'>
                                        {r.is_disqualified ? 'DSQ' : r.is_sparing ? 'SP' : r.waktu}
                                      </div>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            )
                          })
                        })()}`;
content = content.replace(sementaraCloseRegex, sementaraCloseNew);

// 3. final slice render
const finalMainRegex = /\{group\.rows\.slice\(0, 3\)\.map\(r => \([\s\S]*?<td className='py-3 px-4 text-xs font-bold text-gray-800'>\{r\.nama\}<\/td>/m;
const finalMainNew = `{(() => {
                            const isEstafet = selectedCategoryMeta?.stroke?.toLowerCase().includes('estafet') || selectedCategoryMeta?.name?.toLowerCase().includes('estafet');
                            let displayRows = group.rows;
                            if (isEstafet) {
                               const uniqueLanes = new Map();
                               displayRows.forEach(r => {
                                  if (!uniqueLanes.has(r.lintasan)) uniqueLanes.set(r.lintasan, r);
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
                            return displayRows.slice(0, 3).map(r => {
                              const athleteName = (r as any)._teamName ? (r as any)._teamName : r.nama;
                              return (
                              <tr key={r.id}>
                                <td className='py-3 px-4 text-center'>
                                   {renderMedal(r.rank, false)}
                                </td>
                                <td className='py-3 px-4 text-xs font-bold text-gray-800'>{athleteName}</td>`;
content = content.replace(finalMainRegex, finalMainNew);

// close main final
const finalMainCloseRegex = /DSQ' : r\.is_sparing \? 'SP' : r\.waktu\}<\/td>\s*<\/tr>\s*\)\)\}/m;
const finalMainCloseNew = `DSQ' : r.is_sparing ? 'SP' : r.waktu}</td>
                                </tr>
                              )
                            })
                          })()}`;
content = content.replace(finalMainCloseRegex, finalMainCloseNew);

// 4. final modal render
const finalModalRegex = /\{group\.rows\.map\(r => \{\s*const isTop3 = r\.rank <= 3;\s*return \(\s*<tr key=\{r\.id\} className=\{isTop3 \? 'bg-\[#FEF6E8\]' : 'bg-white'\}>\s*<td className='py-3 px-6 text-center'>\s*\{renderMedal\(r\.rank, true\)\}\s*<\/td>\s*<td className=\{`py-3 px-6 text-\[11px\] font-bold \$\{isTop3 \? 'text-\[#B45309\]' : 'text-\[#198182\]'\}`\}>\{r\.nama\}<\/td>/m;
const finalModalNew = `{(() => {
                            const isEstafet = selectedCategoryMeta?.stroke?.toLowerCase().includes('estafet') || selectedCategoryMeta?.name?.toLowerCase().includes('estafet');
                            let displayRows = group.rows;
                            if (isEstafet) {
                               const uniqueLanes = new Map();
                               displayRows.forEach(r => {
                                  if (!uniqueLanes.has(r.lintasan)) uniqueLanes.set(r.lintasan, r);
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
                            return displayRows.map(r => {
                              const isTop3 = r.rank <= 3;
                              const athleteName = (r as any)._teamName ? (r as any)._teamName : r.nama;
                              return (
                              <tr key={r.id} className={isTop3 ? 'bg-[#FEF6E8]' : 'bg-white'}>
                                <td className='py-3 px-6 text-center'>
                                   {renderMedal(r.rank, true)}
                                </td>
                                <td className={\`py-3 px-6 text-[11px] font-bold \${isTop3 ? 'text-[#B45309]' : 'text-[#198182]'}\`}>{athleteName}</td>`;
content = content.replace(finalModalRegex, finalModalNew);

// close final modal
const finalModalCloseRegex = /DSQ' : r\.is_sparing \? 'SP' : r\.waktu\}<\/td>\s*<\/tr>\s*\)\s*\}\)\}/m;
const finalModalCloseNew = `DSQ' : r.is_sparing ? 'SP' : r.waktu}</td>
                              </tr>
                            )
                          })
                        })()}`;
content = content.replace(finalModalCloseRegex, finalModalCloseNew);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Regex patch complete');
