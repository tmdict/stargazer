/* The example set on the guide index's card for the PvP team generator: a set
 * the generator gave, kept here so the index loads neither the data file nor
 * the generator and the build does not run it.
 *
 * `data` is a 5v5 team code and carries its season, so after a season cutover
 * its seasonal artifacts and phantimals draw as retired until the example is
 * replaced. */

import type { SlChoiceTeam } from '@/lib/pvp/generator/types'

export const SL_PREVIEW: {
  data: string
  teams: (Pick<SlChoiceTeam, 'core' | 'flex' | 'pairs'> & {
    // The map's place in the Supreme League list.
    map: number
  })[]
} = {
  data: 'eyJib2FyZHMiOlt7InQiOltbNDMsMl0sWzQ1LDJdLFszOCwyXSxbNDAsMl0sWzQyLDJdLFs0NCwyXSxbMzQsMl0sWzM3LDJdLFszOSwyXSxbNDEsMl0sWzMwLDJdLFszMywyXSxbMzYsMl0sWzEwLDFdLFsxMywxXSxbMTYsMV0sWzUsM10sWzcsM10sWzksM10sWzEyLDFdLFsyLDNdLFs0LDNdLFs2LDNdLFs4LDFdLFsxLDNdLFszLDFdXSwiYyI6W1s3LDMxLDFdLFs5LDEzMywxXSxbMiwxMjgsMV0sWzQsMTA3LDFdLFsxLDEwMCwxXV0sInMiOltbNiw1LDFdLFs1LDEwMDA1LDFdXSwidSI6W1sxLDMxLDEsNF0sWzEsMzEsMiw0XSxbMSwxMDAsMSw0XSxbMSwxMDAsMiw0XSxbMSwxMDcsMSw0XSxbMSwxMDcsMiw0XSxbMSwxMjgsMSw0XSxbMSwxMjgsMiw0XSxbMSwxMzMsMSw0XSxbMSwxMzMsMiw0XV0sImEiOlsxNyxudWxsXSwibSI6ImFyZW5hMSJ9LHsidCI6W1s0MywyXSxbNDUsMl0sWzM4LDJdLFs0MCwyXSxbNDIsMl0sWzI4LDNdLFsyMSwzXSxbMjQsM10sWzE3LDFdLFsyOSwyXSxbMjIsMl0sWzI1LDJdLFsxOCwyXSxbNCwzXSxbNiwxXSxbOCwxXSxbMSwzXSxbMywzXV0sImMiOltbMjgsNTcsMV0sWzIxLDExNywxXSxbNCwzNSwxXSxbMSwxMzEsMV0sWzMsMTEwLDFdXSwicyI6W1syNCwzLDFdXSwidSI6W1sxLDM1LDEsNF0sWzEsMzUsMiw0XSxbMSw1NywxLDRdLFsxLDU3LDIsNF0sWzEsMTEwLDEsNF0sWzEsMTEwLDIsNF0sWzEsMTE3LDEsNF0sWzEsMTE3LDIsNF0sWzEsMTMxLDEsNF0sWzEsMTMxLDIsNF1dLCJhIjpbMTgsbnVsbF0sIm0iOiJwcmVzZXQtc3IxMSJ9LHsidCI6W1s0NSwyXSxbNDIsMl0sWzQ0LDJdLFszMSw1XSxbMzQsNV0sWzM3LDJdLFszOSwyXSxbNDEsMl0sWzIxLDFdLFsyNCw1XSxbMzAsMl0sWzMzLDJdLFszNiw1XSxbMTQsMV0sWzE3LDVdLFsyOSw1XSxbMzIsMl0sWzEwLDVdLFsxMywzXSxbMTYsM10sWzIyLDVdLFsyNSwyXSxbNSwzXSxbNywzXSxbOSwzXSxbMTIsNV0sWzE1LDVdLFsyLDNdLFs0LDNdLFsxLDFdXSwiYyI6W1sxMywxMTIsMV0sWzE2LDEwNiwxXSxbNywxMTEsMV0sWzksMTA5LDFdLFsyLDg3LDFdXSwicyI6W1s0LDUsMV0sWzUsMTAwMDUsMV1dLCJ1IjpbWzEsODcsMSw0XSxbMSw4NywyLDRdLFsxLDEwNiwxLDRdLFsxLDEwNiwyLDRdLFsxLDEwOSwxLDRdLFsxLDEwOSwyLDRdLFsxLDExMSwxLDRdLFsxLDExMSwyLDRdLFsxLDExMiwxLDRdLFsxLDExMiwyLDRdXSwiYSI6WzExLG51bGxdLCJtIjoiYXJlbmEzIn0seyJ0IjpbWzQzLDJdLFs0NSwyXSxbMzgsMl0sWzQwLDJdLFs0MiwyXSxbNDQsMl0sWzI4LDFdLFszNywyXSxbMzksMl0sWzQxLDJdLFsyMSwxXSxbMjQsNV0sWzMwLDJdLFsxNCw1XSxbMTcsNV0sWzI5LDVdLFszMiw1XSxbMTYsMV0sWzIyLDVdLFsyNSwyXSxbNSwzXSxbNywzXSxbOSwxXSxbMTgsMl0sWzIsM10sWzQsM10sWzYsM10sWzgsM10sWzEsMV0sWzMsM11dLCJjIjpbWzcsODQsMV0sWzIsMTI3LDFdLFs2LDk0LDFdLFs4LDkwLDFdLFszLDgwLDFdXSwicyI6W1s1LDUsMV0sWzQsMTAwMDUsMV1dLCJ1IjpbWzEsODAsMSw0XSxbMSw4MCwyLDRdLFsxLDg0LDEsNF0sWzEsODQsMiw0XSxbMSw5MCwxLDRdLFsxLDkwLDIsNF0sWzEsOTQsMSw0XSxbMSw5NCwyLDRdLFsxLDEyNywxLDRdLFsxLDEyNywyLDRdXSwiYSI6WzMsbnVsbF0sIm0iOiJwcmVzZXQtc3IyIn0seyJ0IjpbWzQ1LDJdLFszNSwyXSxbMzgsMl0sWzQwLDJdLFs0MiwyXSxbNDQsMl0sWzQxLDZdLFsyMSw2XSxbMzAsMl0sWzM2LDZdLFsxNCwzXSxbMTcsNl0sWzIwLDNdLFsyNiwyXSxbMjksNl0sWzMyLDJdLFsxMCw2XSxbMTYsM10sWzI1LDZdLFs1LDZdLFsyLDFdLFs0LDNdLFs2LDFdLFs4LDNdLFsxMSwxXSxbMSwzXV0sImMiOltbMTQsMTIzLDFdLFsyMCwxMzIsMV0sWzQsMTEzLDFdLFs4LDEyMCwxXSxbMSwxMjEsMV1dLCJzIjpbWzE2LDEsMV1dLCJ1IjpbWzEsMTEzLDEsNF0sWzEsMTEzLDIsNF0sWzEsMTIwLDEsNF0sWzEsMTIwLDIsNF0sWzEsMTIxLDEsNF0sWzEsMTIxLDIsNF0sWzEsMTIzLDEsNF0sWzEsMTIzLDIsNF0sWzEsMTMyLDEsNF0sWzEsMTMyLDIsNF1dLCJhIjpbOCxudWxsXSwibSI6InByZXNldC1zcjMifV0sIm1vZGUiOiI1djUiLCJzZWFzb24iOjh9',
  teams: [
    { map: 0, core: [128, 107, 100], flex: [{ out: 31, options: [130, 74] }], pairs: [] },
    {
      map: 1,
      core: [131],
      flex: [
        { out: 110, options: [91, 88] },
        { out: 117, options: [88] },
        { out: 57, options: [134, 91, 54] },
      ],
      pairs: [],
    },
    {
      map: 2,
      core: [109, 111],
      flex: [
        { out: 87, options: [91, 52, 116] },
        { out: 106, options: [50] },
      ],
      pairs: [],
    },
    {
      map: 3,
      core: [84, 127],
      flex: [
        { out: 80, options: [91, 54, 104] },
        { out: 90, options: [126, 14] },
      ],
      pairs: [],
    },
    {
      map: 4,
      core: [120, 121],
      flex: [
        { out: 123, options: [61, 92] },
        { out: 113, options: [92] },
      ],
      pairs: [],
    },
  ],
}
