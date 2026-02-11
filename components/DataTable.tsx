
import React from 'react';
import { DataRow } from '../types';

interface DataTableProps {
  data: DataRow[];
}

export const DataTable: React.FC<DataTableProps> = ({ data }) => {
  if (data.length === 0) return null;

  const headers = Object.keys(data[0]);

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            {headers.map((header) => (
              <th
                key={header}
                className="px-4 py-3 text-left font-semibold text-slate-700 whitespace-nowrap"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {data.slice(0, 100).map((row, i) => (
            <tr key={i} className="hover:bg-slate-50 transition-colors">
              {headers.map((header) => (
                <td key={header} className="px-4 py-3 text-slate-600 whitespace-nowrap">
                  {String(row[header])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {data.length > 100 && (
        <div className="p-4 text-center text-slate-400 italic">
          Showing first 100 of {data.length} rows...
        </div>
      )}
    </div>
  );
};
