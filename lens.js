"use strict";

// The camera's lens as glass. Lenses that were really designed for phones, copied from the tables in their patents, with every ray bent at every surface.
// No patent says which phone a lens went into. So each stands for "a lens of this kind", made as big as the phone's own and opened to its f-number; it is never the phone's own.
// What it adds is the shape of the blur: how it changes towards the corners, before and behind the focus, and with the colour. How much lines bend, colours part
// and corners darken stays as measured in the phones' own photos (`leaves` in cameras.js), because that is what their software left of it.
// And light that bounces inside it: `strayLight`.

// A surface: radius (0: flat), gap to the next in mm, index and Abbe number of what follows (1, 0: air), conic constant, numbers for the height to the power of 4, 6, 8 ...
// Only two numbers: the hole that limits the light. reach: half the picture's diagonal it was made for, mm. rims: how wide each element is where the drawing had to be measured.
// largan-3-tele and -long also carry the filter and the cover glass before the sensor. apple-5-f22: one number is misprinted in the patent (second surface, power of 4); 0.018547 is ESTIMATED: the one that makes it sharp.
const LENS_PLANS = {
  // Three plastic lenses, Largan Precision, US 8,094,231 B2, embodiment 1, tables 1 and 2
  "largan-3-tele": { reach: 1.44, surfaces: [
    [0, -0.039],
    [1.68759, 0.448, 1.544, 55.9, -2.44634, -0.0525008, -0.314575, 0.810708, -3.20165],
    [-5.8824, 0.629, 1, 0, -1, -0.189584, -0.332579, 0.578378, -1.45996],
    [-0.67509, 0.375, 1.544, 55.9, -0.480957, 0.0828285, 0.988682, 2.7093, -3.91226],
    [-0.56159, 0.05, 1, 0, -2.78958, -0.700427, 1.11676, 1.44575, -1.40101],
    [2.58142, 0.43, 1.544, 55.9, -17.7215, -0.375363, 0.417439, -0.301811, -0.0435149, 0.12073],
    [0.91184, 0.3, 1, 0, -9.24347, -0.314863, 0.276103, -0.22713, 0.096452, -0.0184219],
    [0, 0.3, 1.517, 64.2],
    [0, 0.2, 1, 0],
    [0, 0.45, 1.517, 64.2],
    [0, 0, 1, 0]] },
  // Three plastic lenses, Largan Precision, US 8,094,231 B2, embodiment 2, tables 3 and 4
  "largan-3-long": { reach: 2.76, surfaces: [
    [0, -0.122],
    [2.26021, 0.77, 1.544, 55.9, -4.23081, 0.0113683, -0.0134388, -0.04921, -0.00184676, 0.0727668, -0.0650078],
    [-9.2197, 0.717, 1, 0, -1, -0.0749191, -0.0511049, 0.086822, -0.152519, 0.142676, -0.0571681],
    [-0.99298, 0.517, 1.583, 30.2, -0.890342, -0.0192644, 0.161233, 0.170913, -0.195075, -0.00751484, 0.0379234],
    [-1.12266, 1.126, 1, 0, -0.765382, 0.083235, 0.0212739, 0.144408, -0.0513585, -0.0260599, 0.0118323],
    [-17.618, 0.67, 1.632, 23.4, -298.208, -0.0258228, 0.0132599, -0.00506864, 0.000592747, 5.43627e-05, -1.45754e-05],
    [5.694, 0.7, 1, 0, -33.7374, -0.0373916, 0.0135604, -0.00386224, 0.000476653, -1.5519e-05, -1.57778e-06],
    [0, 0.3, 1.517, 64.2],
    [0, 0, 1, 0]] },
  // Four plastic lenses, Largan Precision, US 8,411,377 B2, embodiment 4, tables 4-1 and 4-2
  "largan-4": { reach: 2.8, surfaces: [
    [0, -0.062],
    [2.35228, 0.394, 1.53, 55.8, -1.71301, -0.0174178, 0.103426, 0.0248839, -0.594096, 0.699307, 0.497245, -0.736173],
    [2.98779, 0.122, 1, 0, -1, -0.442725, 0.577351, -0.311675, -0.507007, 0.470876, 0.422237, -0.0638966],
    [1.55085, 0.307, 1.53, 55.8, -1, -0.614573, 0.0791905, 0.422834, -0.301918, -0.502189, 0.0613552, 0.854527],
    [1.79538, 0.679, 1, 0, -1, -0.264122, -0.17589, 0.408447, -0.20414, 0.0763956, -0.254666, 0.189305],
    [-4.4467, 0.904, 1.53, 55.8, -175.618, -0.0905403, 0.197882, -0.364373, 0.234801, -0.0521143, -0.00640847, 0.00450485],
    [-1.22594, 0.07, 1, 0, -0.727874, 0.0427081, 0.0401417, -0.146595, 0.0929328, -0.00121316, -0.025893, 0.00908845],
    [1.67046, 0.427, 1.65, 21.4, -13.4957, -0.112312, -0.0459464, 0.00667763, 0.00231878, 0.00038544, 0.000250585, -4.26252e-05],
    [0.98244, 1, 1, 0, -4.7301, -0.143307, 0.0343014, -0.00729121, 0.00104921, -1.16891e-05, -3.60619e-05, 9.55771e-06],
    [0, 0.3, 1.517, 64.2],
    [0, 0, 1, 0]] },
  // Six plastic lenses, Apple, US 10,281,683 B2, lens system 110, tables 1 to 3
  "apple-6": { reach: 4, surfaces: [
    [0, -0.4759],
    [2.2807, 0.7023, 1.545, 56, 0, 0.0001400407, -0.002874932, 0.008591565, -0.00770953, 0.003398327, -0.0005911396],
    [6.4502, 0.4002, 1, 0, 0, -0.01774044, 0.01114244, -0.008412104, 0.003928201, -0.0005330747, -0.0002233758],
    [3.4806, 0.27, 1.661, 20.4, 0, -0.1047521, -0.005338767, 0.01266271, -0.001084964, -0.001347644],
    [2.4649, 0.1633, 1, 0, 0, -0.07172266, -0.01704263, 0.03367332, -0.01864968, 0.003007473],
    [35.5203, 0.6987, 1.545, 56, 0, 0.02701418, 0.007438753, -0.01987469, 0.02191538, -0.01629381, 0.004906629, -0.0004552064],
    [-4.2925, 0.5979, 1, 0, 0, 0.004510428, 0.02112762, -0.0390581, 0.03441951, -0.01654885, 0.003517169, -0.0002179444],
    [-2.0342, 0.36, 1.661, 20.4, -9.513408, 0.009526052, -0.01055262, -0.01127278, 0.009330208, -0.001927536, -0.0005858296, 0.0001388762],
    [-2.9113, 0.05, 1, 0, 0, 0.02752707, -0.01890998, -0.004949452, 0.009323745, -0.003476116, 0.0003368697, 2.721256e-05],
    [2.1215, 0.6038, 1.545, 56, -1, -0.0847198, 0.05117806, -0.03835797, 0.01155769, 0.0003633475, -0.00121613, 0.0003186663, -3.377138e-05, 1.300412e-06],
    [3.9866, 0.6618, 1, 0, 0, -0.004772999, 0.01163544, -0.02515107, 0.01405819, -0.004244921, 0.0007638757, -8.143673e-05, 4.773803e-06, -1.200065e-07],
    [4.7486, 0.5109, 1.545, 56, -1, -0.1822094, 0.07427701, -0.02684964, 0.008036824, -0.00160968, 0.000201343, -1.513545e-05, 6.266069e-07, -1.098847e-08],
    [1.7799, 0.2311, 1, 0, -1, -0.183242, 0.08153634, -0.02991474, 0.007584544, -0.001250846, 0.0001316853, -8.548754e-06, 3.116102e-07, -4.866188e-09],
    [0, 0.2, 1.517, 64.2],
    [0, 0, 1, 0]] },
  // Six plastic lenses, Largan Precision, US 9,823,446 B2, embodiment 3, tables 5 and 6
  "largan-6-f2": { reach: 3.5, surfaces: [
    [0, -0.347],
    [1.785, 0.674, 1.555, 55, 0.23844, -0.0091252, 0.037848, -0.093962, 0.10478, -0.054324, 0.0065871],
    [-39.418, 0.05, 1, 0, -20, -0.0028357, -0.062486, 0.25994, -0.36212, 0.20131, -0.039631],
    [-30.637, 0.22, 1.64, 23.3, -20, -0.027797, -0.012425, 0.29849, -0.49024, 0.31762, -0.069039],
    [4.076, 0.435, 1, 0, -16.868, -0.0026838, 0.038604, 0.059545, -0.14047, 0.10635, -0.015642],
    [8.687, 0.452, 1.544, 55.9, -1, -0.14969, 0.23493, -1.035, 2.1863, -2.6065, 1.6127, -0.39106],
    [23.668, 0.266, 1, 0, -1, -0.086535, 0.12426, -0.36649, 0.53949, -0.45498, 0.20548, -0.036662],
    [-3.318, 0.818, 1.535, 55.7, -4.8377, 0.011427, 0.053795, -0.042022, 0.014889, -0.0020174],
    [-1.472, 0.084, 1, 0, -2.5558, 0.011754, -0.0090493, 0.0018853, 0.018151, -0.013571, 0.0036826, -0.00035814],
    [4.398, 0.491, 1.583, 30.2, 0.43237, -0.078643, 0.018682, -0.010607, 0.0020294, -0.00013497],
    [1.984, 0.533, 1, 0, -10.921, -0.039241, 0.00071215, 0.0036829, -0.0032805, 0.0011341, -0.00016797, 9.0546e-06],
    [3.781, 0.38, 1.544, 55.9, -19.88, -0.20851, 0.08861, -0.023733, 0.0048646, -0.00069432, 5.7587e-05, -2.0537e-06],
    [1.717, 0.45, 1, 0, -7.1108, -0.12166, 0.050973, -0.016587, 0.0040264, -0.00062006, 5.1314e-05, -1.7201e-06],
    [0, 0.2, 1.517, 64.2],
    [0, 0, 1, 0]] },
  // Six plastic lenses, Largan Precision, US 9,823,446 B2, embodiment 8, tables 15 and 16
  "largan-6-f22": { reach: 3.26, surfaces: [
    [0, -0.32],
    [1.479, 0.568, 1.544, 55.9, 0.15957, -0.012492, 0.075892, -0.23788, 0.3255, -0.19389],
    [-155.451, 0.05, 1, 0, -70, -0.053893, -0.11668, 0.68155, -1.1202, 0.8044, -0.23146],
    [-5.732, 0.23, 1.583, 30.2, -43.029, -0.047189, -0.013121, 0.7378, -1.4996, 1.2893, -0.3814],
    [7.331, 0.415, 1, 0, 18.994, 0.018209, 0.063942, 0.18843, -0.46378, 0.35743, 0.00078604],
    [7.832, 0.31, 1.608, 25.7, -50, -0.30714, 0.51234, -2.5718, 6.827, -10.414, 8.2898, -2.6002],
    [4.672, 0.262, 1, 0, -6.0758, -0.18751, 0.23529, -0.86512, 1.6704, -1.8399, 1.0625, -0.23565],
    [-3.306, 0.506, 1.544, 55.9, -22.371, 0.016088, 0.082061, -0.10619, 0.047866, -0.0073709],
    [-1.687, 0.254, 1, 0, -1.4883, 0.025735, -0.0064806, 0.0047927, 0.055093, -0.054965, 0.018923, -0.0022967],
    [3.544, 0.336, 1.64, 23.3, -7.2875, -0.11653, 0.041369, -0.032604, 0.0073755, -0.00038128],
    [3.132, 0.711, 1, 0, -30.481, -0.065131, -0.0044224, 0.0090529, -0.010087, 0.0045557, -0.00087141, 6.2085e-05],
    [-76.923, 0.38, 1.535, 55.7, 1, -0.3057, 0.16628, -0.05738, 0.015218, -0.0027788, 0.00029685, -1.4076e-05],
    [2.494, 0.3, 1, 0, -12.807, -0.17512, 0.094642, -0.040636, 0.012564, -0.002467, 0.00026627, -1.188e-05],
    [0, 0.175, 1.517, 64.2],
    [0, 0, 1, 0]] },
  // Six plastic lenses, Largan Precision, US 9,823,446 B2, embodiment 9, tables 17 and 18
  "largan-6-wide": { reach: 3.27, surfaces: [
    [0, -0.277],
    [1.493, 0.479, 1.544, 55.9, 0.1477, -0.015325, 0.078694, -0.24302, 0.3289, -0.19405],
    [12.347, 0.09, 1, 0, 13.433, -0.043799, -0.14478, 0.68445, -1.1024, 0.80414, -0.23146],
    [-6.695, 0.235, 1.607, 26.6, -59.739, -0.030456, -0.0077719, 0.71369, -1.4779, 1.289, -0.3814],
    [10.538, 0.357, 1, 0, 33.474, 0.017778, 0.088082, 0.20501, -0.48811, 0.35676, 0.0007822],
    [3.917, 0.311, 1.583, 30.2, -33.645, -0.29562, 0.53532, -2.5669, 6.8118, -10.414, 8.2898, -2.6002],
    [2.585, 0.21, 1, 0, -9.7398, -0.18707, 0.24762, -0.86361, 1.6646, -1.8457, 1.0625, -0.23561],
    [83.333, 0.742, 1.544, 55.9, -60, 0.017382, 0.081688, -0.10614, 0.04789, -0.0074604],
    [-2.009, 0.358, 1, 0, -1.061, 0.021469, -0.0038834, 0.0051132, 0.055093, -0.054962, 0.01893, -0.0022901],
    [6.442, 0.354, 1.633, 23.4, -4.7989, -0.11068, 0.04463, -0.032435, 0.007283, -0.00030909],
    [3.672, 0.544, 1, 0, -50.293, -0.056704, -0.0040056, 0.0089877, -0.010115, 0.0045519, -0.00087064, 6.328e-05],
    [-8.818, 0.4, 1.535, 55.7, -3.8905, -0.30716, 0.16785, -0.057073, 0.015238, -0.0027835, 0.00029442, -1.4911e-05],
    [2.983, 0.3, 1, 0, -8.5047, -0.17772, 0.095047, -0.040463, 0.012562, -0.002471, 0.00026598, -1.1842e-05],
    [0, 0.175, 1.517, 64.2],
    [0, 0, 1, 0]] },
  // Five plastic lenses, Apple, US 9,817,213 B2, embodiment 1, tables 1A and 1B
  "apple-5-f22": { reach: 3.1, surfaces: [
    [0, -0.08],
    [4.047, 0.5816, 1.535, 56.3, 0, -0.0166202, -0.00493428, -0.00749514, 0.00409086, -3.16287e-08],
    [-6.684, 0.1848, 1, 0, 0, 0.018547, -0.0251462, 0.000380967, 0.00568587, 3.42202e-08],
    [3.023, 0.3341, 1.651, 21.5, 0, -0.0587245, 0.0403854, -0.0640387, 0.0407865, -0.00498468, -0.00194088],
    [1.567, 0.2442, 1, 0, 0, -0.135933, 0.0979904, -0.121103, 0.0710982, -0.0181782, 0.000644858],
    [4.1, 0.9292, 1.545, 55.9, 0, -0.0209114, 0.0357964, -0.0143136, -0.00424069, 0.00647181, -0.00154163],
    [-6.989, 0.6684, 1, 0, 0, -0.0323375, -0.0169196, 0.026529, -0.0104489, 0.000360144, 0.000900338],
    [3.079, 0.4704, 1.545, 55.9, 0, 0.0301265, -0.0833714, 0.0382411, -0.0154008, 0.00356984, -0.000454469],
    [3.059, 0.3986, 1, 0, 0, 0.0438168, -0.0584478, 0.0190221, -0.00290284, 0.000166952, -5.22616e-06],
    [2.409, 0.789, 1.545, 55.9, 0, -0.179764, 0.0509968, -0.00576923, 3.16643e-05, -2.36233e-05, 3.62411e-06],
    [1.375, 0.35, 1, 0, -4.42004043, -0.069373, 0.0204998, -0.00415811, 0.00043517, -1.78683e-05],
    [0, 0.2, 1.516, 64.1],
    [0, 0, 1, 0]] },
  // Six plastic lenses, Apple, US 10,310,222 B2, lens system 110, tables 1 to 3
  "apple-6-f18": { reach: 3.17, surfaces: [
    [0, -0.2967],
    [2.2001, 0.5857, 1.545, 56, 0, 0.00194742, 0.00301649, 0.00779493, -0.016173, 0.0151498, -0.00533754],
    [7.8533, 0.3165, 1, 0, 0, -0.030643, 0.0308167, -0.0192082, -0.00231225, 0.0113409, -0.00734768],
    [3.9452, 0.254, 1.64, 23.5, 0, -0.234868, 0.152848, -0.0571983, -0.0228201, 0.03238, -0.0147561],
    [1.8392, 0.1433, 1, 0, 0, -0.24244, 0.179201, -0.126144, 0.0661102, -0.0265255, 0.00454964],
    [3.7628, 0.6553, 1.545, 56, 0, -0.00640257, -0.00756965, -0.0269463, 0.0307352, -0.0202858, 0.00461602],
    [-9.1748, 0.31, 1, 0, 0, -0.0113243, 0.0265339, -0.0456762, 0.0214388, -0.00808709, 0.00167454],
    [-4.8096, 0.5241, 1.545, 56, 0, -0.0624328, 0.107479, -0.129872, 0.0949171, -0.0391544, 0.008339, -0.000296682, -0.00016441],
    [9.234, 0.1, 1, 0, 0, -0.3558, 0.275575, -0.154492, 0.0596377, -0.0143857, 0.00449095, -0.00159437, 0.000227097],
    [1.4328, 0.5271, 1.545, 56, -1, -0.133939, 0.0665563, -0.0472003, -0.00572527, 0.0225401, -0.0111988, 0.00226626, -0.000164895],
    [4.9841, 0.4706, 1, 0, 0, 0.176831, -0.148911, 0.0253123, 0.0170834, -0.011503, 0.00300751, -0.000378263, 1.87296e-05, 1.19759e-08],
    [1.7349, 0.45, 1.545, 56, -1, -0.335772, 0.0943709, 0.0516187, -0.0701966, 0.0350377, -0.00952759, 0.0014743, -0.00012178, 4.16141e-06],
    [1.0513, 0.3034, 1, 0, -1, -0.4107, 0.252834, -0.122801, 0.0426734, -0.0102969, 0.00169864, -0.000183493, 1.16681e-05, -3.29217e-07],
    [0, 0.21, 1.517, 64.2],
    [0, 0, 1, 0]] },
  // Six plastic lenses, Apple, US 10,310,222 B2, lens system 310, tables 8 to 10
  "apple-6-f16": { reach: 3.17, surfaces: [
    [0, -0.3951],
    [2.1756, 0.6544, 1.545, 56, 0, 0.000825223, -0.00299609, 0.0171973, -0.0219341, 0.0136537, -0.00329595],
    [5.6999, 0.3229, 1, 0, 0, -0.0320105, 0.0177708, 0.00596848, -0.0241576, 0.0183625, -0.00566392],
    [3.3679, 0.254, 1.64, 23.5, 0, -0.227371, 0.150516, -0.0709038, 0.00567661, 0.00922668, -0.0047232],
    [1.7398, 0.1, 1, 0, 0, -0.247448, 0.16961, -0.0969671, 0.0322901, -0.00677602, 0.000257212],
    [2.8649, 0.6055, 1.545, 56, 0, -0.0223168, -0.00922651, 0.0019283, 0.000478187, -0.00374586, 0.00104105],
    [23.5583, 0.31, 1, 0, 0, -0.0085273, 0.023249, -0.042622, 0.026141, -0.0124657, 0.00265686],
    [-17.2738, 0.5743, 1.545, 56, 0, -0.0559557, 0.0997637, -0.137635, 0.124323, -0.0695136, 0.0216548, -0.00298219, 6.54872e-05],
    [6.8186, 0.1, 1, 0, 0, -0.361595, 0.328701, -0.2617, 0.17764, -0.0919553, 0.0335442, -0.00725386, 0.00067025],
    [1.4008, 0.4636, 1.545, 56, -1, -0.146903, 0.111619, -0.106318, 0.0450646, -0.00639219, -0.00142573, 0.000556361, -4.7257e-05],
    [3.8035, 0.4723, 1, 0, 0, 0.145204, -0.111738, 0.00516617, 0.0229024, -0.0121388, 0.00293462, -0.000352166, 1.67609e-05, 1.19759e-08],
    [1.7499, 0.4732, 1.545, 56, -1, -0.303107, 0.0828582, 0.029258, -0.0359895, 0.015359, -0.00362246, 0.000494594, -3.66706e-05, 1.14499e-06],
    [1.1282, 0.3099, 1, 0, -1, -0.339529, 0.178823, -0.0730192, 0.0213374, -0.00444491, 0.000667665, -7.01913e-05, 4.59102e-06, -1.37488e-07],
    [0, 0.21, 1.517, 64.2],
    [0, 0, 1, 0]] },
  // Seven plastic lenses, Genius, US 11,385,443 B2, first embodiment, figures 8 and 9
  "genius-7": { reach: 4.18, rims: [1.39, 1.39, 1.36, 1.36, 1.3, 1.3, 1.47, 1.47, 1.57, 1.95, 1.97, 2.76, 2.91, 3.65, 4.43, 4.5], surfaces: [
    [0, -0.171],
    [2.584, 0.482, 1.544, 55.951, -3.800474, 0.008773511, -0.01258399, -0.006082128, -0.001281258, 0.001036079, 0.0004134903, -0.0001723716],
    [5.752, 0.013, 1, 0, -30.14625, -0.03437705, -0.02143244, 0.01364447, -0.004096198, 0.0008358624, -0.0002487226, 3.86947e-05],
    [2.632, 0.183, 1.671, 19.243, -9.146763, 0.002268661, -0.0320778, 0.02878824, -0.005380685, -0.0008720854, -0.0005697115, 0.0002602155],
    [2.096, 0.13, 1, 0, -4.454367, 0.03145364, -0.03266874, 0.03244312, -0.01323117, -0.001398177, 0.001631486, -0.0002607753],
    [3.265, 0.76, 1.544, 55.951, -2.57546, 0.02045281, -8.90944e-05, 0.009892236, -0.005262773, 0.0007986988, 0.000250859, -5.060713e-05],
    [22.375, 0.355, 1, 0, -409.847, 0.008569886, -0.006077682, 0.006432613, -0.002722549, 0.0004936465, 0.0004963716, 2.986137e-06],
    [15.3, 0.383, 1.544, 55.951, -109.6897, -0.01040186, -0.00617052, -0.004725568, 0.004558509, -0.002465061, 0.0001640735, 6.148682e-05, 5.061783e-05, 3.311234e-06],
    [27.777, 0.457, 1, 0, -1070988000, -0.01835201, 3.753503e-05, -0.01256634, 0.00834516, -0.002479073, 0.0001311085, -1.117501e-05, 5.177939e-06, 1.735842e-05],
    [58.559, 0.388, 1.671, 19.243, -727.8646, -0.008461817, 0.02029745, -0.04531293, 0.02647364, -0.008458424, 0.001007572, -2.618169e-05, 2.342226e-05, -1.049607e-05],
    [8.328, 0.05, 1, 0, -262.2769, -0.01612544, 0.02830405, -0.03753541, 0.01864005, -0.005274142, 0.0008433114, -6.793326e-05, 3.678152e-06, -2.867721e-07],
    [2.374, 0.476, 1.544, 55.951, -8.453605, -0.004660543, -0.005408072, -0.005895776, 0.001888072, -0.00046875, 9.46149e-05, -2.795417e-06, -3.928322e-07, -2.976292e-07],
    [3.141, 0.475, 1, 0, -0.8179937, -0.01330989, -0.003961758, -0.002617729, 0.001554297, -0.0003023705, 2.581333e-05, -8.693973e-07, 4.360042e-08, -5.197764e-09],
    [2.382, 0.589, 1.544, 55.951, -17.20831, -0.04537113, -0.02335687, 0.01690088, -0.004632665, 0.0007308867, -6.873351e-05, 3.470112e-06, -6.920716e-08, -7.3178e-11],
    [1.556, 0.406, 1, 0, -4.914001, -0.04200463, 0.008320001, -0.0009637318, 3.390627e-05, 3.221582e-06, -3.536516e-07, 1.333019e-08, -1.87488e-10, -2.964e-12],
    [0, 0.2, 1.56, 51.3],
    [0, 0, 1, 0]] },
};
// Which design stands in for which phone, chosen by f-number, view and time. ASSUMED, all of them.
const LENS_OF = {
  nokia6300: "largan-3-tele", k800i: "largan-3-long", iphone4: "largan-4", s2: "largan-6-f22", s3: "largan-6-f22", lumia520: "largan-6-f22", iphone5s: "apple-5-f22", s5: "largan-6-f22", p20lite: "largan-6-wide", redmi4: "largan-6-f2", s7: "apple-6",
  iphone7: "apple-6-f18", pixel2: "apple-6", iphone11: "apple-6", p30pro: "apple-6-f16", iphone13: "genius-7", pixel6: "genius-7", s23u: "genius-7", iphone15p: "genius-7", redmi8: "apple-6", a52: "apple-6",
};
const LENS_WAVES = [0.61, 0.535, 0.465], LENS_LINES = 33; // red, green, blue, in thousandths of a mm; heights on the sensor in the table
// Refractive index at a wavelength, through the two numbers a drawing gives.
const bentBy = (n, v, wave) => v > 0 ? n + (n - 1) / v / (1 / 0.4861 ** 2 - 1 / 0.6563 ** 2) * (1 / wave ** 2 - 1 / 0.5876 ** 2) : n;
const lengthOf = lens => lens.slice(0, -1).reduce((sum, s) => sum + s.gap, 0);

function planned({ surfaces, rims = [] }) {
  let element = 0;
  return surfaces.map(([radius, gap, n = 1, v = 0, k = 0, ...a]) => ({ bend: radius ? 1 / radius : 0, k, a, gap, n, v, wide: Infinity, stop: false, rim: Infinity })).map((s, i) => surfaces[i].length === 2 ? { ...s, stop: true } : { ...s, rim: rims[element++] ?? Infinity });
}
// Where a ray meets a bent surface, looked for in small steps, so that the first crossing is found and not one behind the next wave. Moves p; gives how steep it is there, or null.
function meet(p, d, { bend, k, a, wide }, z0, reachIn) {
  const over = p[0] * p[0] + p[1] * p[1] - wide * wide, side = d[0] * d[0] + d[1] * d[1], inward = p[0] * d[0] + p[1] * d[1], go = t => { p[0] += d[0] * t; p[1] += d[1] * t; p[2] += d[2] * t; };
  if (over > 0 && reachIn) { const q = inward * inward - side * over; if (inward >= 0 || q < 0) return null; go((-inward - Math.sqrt(q)) / side); } // beside the glass: on to its rim, there is nothing to hit before
  for (let i = 0; i < 40; i++) {
    const r2 = p[0] * p[0] + p[1] * p[1], q = 1 - (1 + k) * bend * bend * r2;
    if (q <= 1e-6) return null;
    const root = Math.sqrt(q); let depth = bend * r2 / (1 + root), slope = bend / (2 * root), power = r2;
    for (let m = 0; m < a.length; m++) { slope += (m + 2) * a[m] * power; power *= r2; depth += a[m] * power; }
    const off = z0 + depth - p[2];
    if (Math.abs(off) < 1e-9) return slope;
    const along = d[2] - 2 * slope * (p[0] * d[0] + p[1] * d[1]);
    if (Math.abs(along) < 1e-6) return null;
    go(Math.max(-0.3, Math.min(0.3, off / along)));
  }
  return null;
}
// A ray from the scene through the whole lens. z grows towards the sensor and is 0 at the first surface. Gives where it leaves and its direction, or null. heights: how far out it met each surface.
function throughLens(lens, at, way, wave, heights) {
  const p = [...at], d = [...way]; let z0 = 0, before = 1;
  for (let i = 0; i < lens.length; i++) {
    const s = lens[i];
    if (s.stop || !i) { const t = (z0 - p[2]) / d[2]; for (let c = 0; c < 3; c++) p[c] += d[c] * t; }
    const slope = s.stop ? 0 : meet(p, d, s, z0, i > 0);
    if (slope === null) return null;
    const h = Math.hypot(p[0], p[1]);
    if (heights) heights[i] = h;
    if (h > s.wide) return null;
    z0 += s.gap;
    if (s.stop) continue;
    const after = bentBy(s.n, s.v, wave), m = before / after, l = 1 / Math.hypot(2 * slope * p[0], 2 * slope * p[1], 1), n = [-2 * slope * p[0] * l, -2 * slope * p[1] * l, l], c = n[0] * d[0] + n[1] * d[1] + n[2] * d[2], q = 1 - m * m * (1 - c * c);
    if (c <= 0 || q <= 0) return null;
    const f = Math.sqrt(q) - m * c; for (let e = 0; e < 3; e++) d[e] = d[e] * m + n[e] * f;
    before = after;
  }
  return { at: p, way: d };
}
// Focal length, and where the sensor belongs for far things (behind the last surface), from a ray close to the axis.
function focusOf(lens) { const h = 1e-4, r = throughLens(lens, [0, h, -1], [0, 0, 1], 0.5876), slope = r.way[1] / r.way[2]; return { focal: -h / slope, behind: r.at[2] - r.at[1] / slope - lengthOf(lens) }; }
// Sets the hole for this f-number, and every surface just as wide as light for a sensor of this half diagonal needs.
function openedTo(lens, f, reach) {
  const { focal } = focusOf(lens), hole = lens.findIndex(s => s.stop), most = focal / f / 2, high = [], need = lens.map(() => 0);
  for (const s of lens) s.wide = Infinity;
  throughLens(lens, [0, most, -1], [0, 0, 1], 0.5876, high);
  for (const s of lens) s.wide = s.rim;
  lens[hole].wide = high[hole];
  for (let a = 0; a <= 24; a++) for (let y = -80; y <= 80; y++) {
    const tilt = Math.atan(reach / focal) * a / 24, w = [0, Math.sin(tilt), Math.cos(tilt)];
    if (throughLens(lens, [0, 3 * most * y / 80 - 2 * w[1], -2 * w[2]], w, 0.5876, high)) high.forEach((h, i) => { need[i] = Math.max(need[i], h); });
  }
  lens.forEach((s, i) => { if (i !== hole) s.wide = Math.min(need[i] * 1.01, s.rim); });
  return lens;
}
// The rays that get through from one direction (radians), evenly spread over the opening. from: how far away the light is, mm.
function beamOf(lens, tilt, wave, from = Infinity) {
  const { wide } = lens.find(s => s.stop), w = [0, Math.sin(tilt), Math.cos(tilt)], far = 4 * wide, out = [];
  const ray = (x, y) => {
    if (from === Infinity) return throughLens(lens, [x, y - w[1], -w[2]], w, wave);
    const d = [x, y + w[1] * from, w[2] * from], l = Math.hypot(...d); return throughLens(lens, [x - d[0] / l, y - d[1] / l, -d[2] / l], d.map(n => n / l), wave);
  };
  let lo = Infinity, hi = -Infinity;
  for (let i = -100; i <= 100; i++) { const y = far * i / 100; if ([0, 0.45, 0.8].some(k => ray(k * wide, y))) { lo = Math.min(lo, y); hi = Math.max(hi, y); } } // near the edge the beam is a crescent, so its height isn't the one of its middle
  if (lo > hi) return out;
  lo -= far / 100; hi += far / 100; const side = 1.25 * Math.max(wide, (hi - lo) / 2);
  for (let j = 0; j < 17; j++) for (let i = 0; i < 9; i++) { const r = ray(side * (i + 0.5) / 9, lo + (hi - lo) * (j + 0.5) / 17); if (r) out.push(r, { at: [-r.at[0], r.at[1], r.at[2]], way: [-r.way[0], r.way[1], r.way[2]] }); }
  return out;
}
// The lens of this phone for one photo, or null. half: from the middle of the picture to its corner; zoom: the focal length its picture shows; own35: the real one, all three in dots; away: where it is focused, mm.
let lensMade = null;
function lensFor(id, { f, lens: long }, { half, zoom, own35, away }) {
  const name = [id, half, zoom, own35, away].join(" ");
  if (lensMade?.name === name) return lensMade.lens;
  const plan = LENS_PLANS[LENS_OF[id]], make = () => {
    const raw = planned(plan), own = focusOf(raw), q = long / own.focal, corner = Math.min(half / zoom * 1.03, 0.98 * plan.reach / own.focal), pitch = long / own35; // no wider than the design was made for: beyond, its edge is used
    const lens = openedTo(raw.map(s => ({ ...s, bend: s.bend / q, gap: s.gap * q, rim: s.rim * q, a: s.a.map((n, i) => n * q ** (-3 - 2 * i)) })), f, long * corner), near = focusOf(lens), end = lengthOf(lens), step = corner / (LENS_LINES - 1);
    // Where the sensor has to stand so that the middle and the parts around it are sharpest together; for nearer things farther back.
    const best = beams => {
      let up = 0, low = 0;
      for (const rays of beams) if (rays.length > 2) for (const k of [0, 1]) {
        const a = rays.map(r => { const s = r.way[k] / r.way[2]; return [r.at[k] + s * (end - r.at[2]), s]; }), [m0, m1] = [0, 1].map(e => a.reduce((sum, n) => sum + n[e], 0) / a.length);
        for (const [y, s] of a) { up -= (y - m0) * (s - m1) / a.length; low += (s - m1) ** 2 / a.length; }
      }
      return low > 0 ? up / low : near.behind;
    };
    const green = LENS_WAVES[1], far = best([0, 0.35, 0.6].map(k => beamOf(lens, Math.atan(corner * k), green))), sensor = end + far + Math.max(0, best([beamOf(lens, 0, green, away)]) - best([beamOf(lens, 0, green)])), hole = lens.findIndex(s => s.stop);
    let pupil = 0; // the place all rays seem to go through from the front
    if (hole) { let least = Infinity, found = 0; const high = [], w = [0, Math.sin(0.02), Math.cos(0.02)]; for (let i = -300; i <= 300; i++) { const y = i / 1000 * long / 4; if (throughLens(lens, [0, y - w[1], -w[2]], w, green, high) && high[hole] < least) { least = high[hole]; found = y; } } pupil = -found / Math.tan(0.02); }
    const table = [], more = lens.some(s => s.rim < Infinity) ? 1.6 : 1.16; // how much more than the beam is searched; with narrow edges it folds back on itself near the corner
    for (const wave of LENS_WAVES) for (let i = 0, last = -1; i < LENS_LINES; i++) {
      const rays = beamOf(lens, Math.atan(step * i), wave), n = rays.length, side = step * i * away, deep = away - pupil, close = beamOf(lens, Math.atan2(side, deep), wave, Math.hypot(side, deep)), // from far away for the blur, from what is in focus for the place: a phone lies so close that the two differ by many dots
         y = (r, z) => r.at[1] + r.way[1] * (z - r.at[2]) / r.way[2], x = (r, z) => r.at[0] + r.way[0] * (z - r.at[2]) / r.way[2];
      if (n <= 2 || close.length <= 2) return null;
      const middle = (rays, z) => rays.reduce((sum, r) => sum + y(r, z), 0) / rays.length, at = middle(close, sensor), m = middle(rays, end + far), back = close.map(r => y(r, end)), lo = Math.min(...back), hi = Math.max(...back);
      if (at <= last) return null; // two directions on one spot: not a lens for this view
      last = at; table.push({ at, middle: (lo + hi) / 2, along: (hi - lo) / 2 * more, across: Math.max(...close.map(r => Math.abs(x(r, end)))) * more, blur: Math.sqrt(rays.reduce((sum, r) => sum + x(r, end + far) ** 2 + (y(r, end + far) - m) ** 2, 0) / n / 2) / pitch });
    }
    return { plan: LENS_OF[id], surfaces: lens, sensor, pupil, end, pitch, focal: long, most: corner, table };
  };
  const lens = plan ? make() : null;
  lensMade = { name, lens };
  return lens;
}
// For the graphics chip: every surface in four times four numbers, then the table. What light turns by at each on its way from the sensor stands behind the last height number; 0: a plain hole.
const LENS_MOST = 17;
function packLens({ surfaces, table }) {
  const out = new Float32Array(4 * (LENS_MOST * 4 + LENS_LINES * 3 * 2)); let z = 0;
  surfaces.forEach((s, i) => {
    out.set([s.bend, s.k, z, s.wide, ...Array.from({ length: 9 }, (_, m) => s.a[m] || 0), ...LENS_WAVES.map(w => s.stop ? 0 : bentBy(s.n, s.v, w) / (i ? bentBy(surfaces[i - 1].n, surfaces[i - 1].v, w) : 1))], i * 16);
    z += s.gap;
  });
  table.forEach((e, i) => { out.set([e.at, e.middle, e.along, e.across], 4 * (LENS_MOST * 4 + i)); out[4 * (LENS_MOST * 4 + LENS_LINES * 3 + i)] = e.blur; });
  return out;
}

// ---------- light that bounces inside ----------
// How much of the light a coated surface throws back, head on, and how much the sensor does. Nobody publishes it for these phones: GUESSED. Bare plastic throws back 4 to 6 %.
const COATED = from => +from.slice(0, 4) < 2010 ? 0.015 : +from.slice(0, 4) < 2015 ? 0.01 : 0.005, CHIP_MIRRORS = 0.03;
// What one lamp leaves where it doesn't belong: turned back at one surface or the sensor, forward again at another. Every pair of them, in three colours, traced from the lamp.
// lamp: x, y in dots from the middle; light: all of it, summed over the dots it covers, for red, green, blue. Gives the stray light of one dot for every block of `block` dots.
async function strayLight(lens, w, h, lamp, coat, { grid = 32, block = 8, pause = async () => {} } = {}) {
  const planes = []; let z = 0;
  lens.surfaces.forEach((s, i) => { const all = LENS_WAVES.map(v => bentBy(s.n, s.v, v)); planes.push({ ...s, z, after: all, before: i ? planes[i - 1].after : [1, 1, 1] }); z += s.gap; });
  const { sensor, pitch, focal } = lens, n = planes.length, edge = Math.hypot(w, h) / 2 * pitch, bw = Math.ceil(w / block), bh = Math.ceil(h / block), out = new Float32Array(bw * bh * 3), r = { p: [0, 0, 0], d: [0, 0, 0], light: 1 };
  // On to one surface, and there through it or back. false: the light is lost.
  const go = (g, c, back) => {
    const { p, d } = r;
    if (g.stop) { const t = (g.z - p[2]) / d[2]; p[0] += d[0] * t; p[1] += d[1] * t; p[2] = g.z; return p[0] * p[0] + p[1] * p[1] <= g.wide * g.wide; }
    const slope = meet(p, d, g, g.z, true);
    if (slope === null || p[0] * p[0] + p[1] * p[1] > g.wide * g.wide) return false;
    const down = d[2] > 0, l = (down ? 1 : -1) / Math.hypot(2 * slope * p[0], 2 * slope * p[1], 1), nx = -2 * slope * p[0] * l, ny = -2 * slope * p[1] * l, nz = l, k = nx * d[0] + ny * d[1] + nz * d[2];
    if (k <= 0) return false;
    const a = (down ? g.before : g.after)[c], b = (down ? g.after : g.before)[c], m = a / b, q = 1 - m * m * (1 - k * k);
    let part = 1; // what bare plastic would throw back at this slant, made smaller by as much as the coating does head on
    if (q > 0) { const t = Math.sqrt(q), s1 = (a * k - b * t) / (a * k + b * t), p1 = (b * k - a * t) / (b * k + a * t); part = Math.min(1, (s1 * s1 + p1 * p1) / 2 * coat / ((a - b) / (a + b)) ** 2); }
    if (back) { r.light *= part; d[0] -= 2 * k * nx; d[1] -= 2 * k * ny; d[2] -= 2 * k * nz; return true; }
    if (q <= 0) return false;
    const f = Math.sqrt(q) - m * k; r.light *= 1 - part; d[0] = d[0] * m + nx * f; d[1] = d[1] * m + ny * f; d[2] = d[2] * m + nz * f; return true;
  };
  const flat = () => { const t = (sensor - r.p[2]) / r.d[2]; r.p[0] += r.d[0] * t; r.p[1] += r.d[1] * t; r.p[2] = sensor; return t >= 0; };
  // Turning back at i (n: the sensor) and forward again at j; without them straight through.
  const land = (c, i, j) => {
    if (i == null) { for (let m = 0; m < n; m++) if (!go(planes[m], c)) return false; return flat(); }
    for (let m = 0; m < i; m++) if (!go(planes[m], c)) return false;
    if (i === n) { if (!flat() || r.p[0] ** 2 + r.p[1] ** 2 >= edge * edge) return false; r.d[2] = -r.d[2]; r.light *= CHIP_MIRRORS; } else if (!go(planes[i], c, true)) return false;
    for (let m = i - 1; m > j; m--) if (!go(planes[m], c)) return false;
    if (!go(planes[j], c, true)) return false;
    for (let m = j + 1; m < n; m++) if (!go(planes[m], c)) return false;
    return flat();
  };
  const far = Math.hypot(lamp.x, lamp.y), ux = far > 1e-6 ? lamp.x / far : 0, uy = far > 1e-6 ? lamp.y / far : 1, slope = far * pitch / focal, tilt = 1 / Math.hypot(1, slope), side = 1.3 * planes[0].wide;
  const start = q => { r.p[0] = side * (2 * (q % grid + 0.5) / grid - 1); r.p[1] = side * (2 * ((q / grid | 0) + 0.5) / grid - 1) - slope; r.p[2] = -1; r.d[0] = 0; r.d[1] = slope * tilt; r.d[2] = tilt; r.light = 1; };
  const direct = [0, 1, 2].map(c => { let sum = 0; for (let q = 0; q < grid * grid; q++) { start(q); if (land(c)) sum += r.light; } return sum; });
  if (direct.some(n => !n)) return null;
  const at = new Float64Array(grid * grid * 3), put = (x, y, c, v) => {
    const p = (x + w / 2) / block - 0.5, q = (y + h / 2) / block - 0.5, i = Math.floor(p), j = Math.floor(q), u = p - i, t = q - j;
    for (const [a, b, s] of [[i, j, (1 - u) * (1 - t)], [i + 1, j, u * (1 - t)], [i, j + 1, (1 - u) * t], [i + 1, j + 1, u * t]]) if (a >= 0 && b >= 0 && a < bw && b < bh) out[(b * bw + a) * 3 + c] += v * s;
  };
  const glass = planes.flatMap((s, i) => s.stop ? [] : [i]);
  for (const i of [...glass, n]) for (const j of glass) {
    if (j >= i) continue;
    await pause();
    for (let c = 0; c < 3; c++) {
      let any = false;
      for (let q = 0; q < grid * grid; q++) { start(q); if (land(c, i, j)) { at[q * 3] = (uy * r.p[0] + ux * r.p[1]) / pitch; at[q * 3 + 1] = (uy * r.p[1] - ux * r.p[0]) / pitch; at[q * 3 + 2] = r.light; any = true; } else at[q * 3 + 2] = 0; }
      if (!any) continue;
      // Four neighbouring rays stay neighbours: their light fills the patch between them. At the edge a ray without neighbours keeps its light to itself.
      const give = lamp.light[c] / direct[c] / block ** 2;
      for (let y = 0; y < grid; y++) for (let x = 0; x < grid; x++) {
        const P = (y * grid + x) * 3, v = at[P + 2] * give;
        if (!v) continue;
        const R = P + 3, D = P + grid * 3, K = D + 3;
        if (x + 1 < grid && y + 1 < grid && at[R + 2] && at[D + 2] && at[K + 2]) {
          const size = (a, b, d, e) => Math.max(Math.abs(at[a] - at[b]), Math.abs(at[d] - at[e]), Math.abs(at[a + 1] - at[b + 1]), Math.abs(at[d + 1] - at[e + 1])) / block, long = size(R, P, K, D), tall = size(D, P, K, R);
          if (long > 80 || tall > 80) continue; // stretched over a large part of the picture: a fold, almost no light
          const nu = Math.floor(long) + 1, nv = Math.floor(tall) + 1, each = v / nu / nv;
          for (let b = 0; b < nv; b++) for (let a = 0; a < nu; a++) { const t = (b + 0.5) / nv, u = (a + 0.5) / nu, s0 = (1 - u) * (1 - t), s1 = u * (1 - t), s2 = (1 - u) * t, s3 = u * t; put(at[P] * s0 + at[R] * s1 + at[D] * s2 + at[K] * s3, at[P + 1] * s0 + at[R + 1] * s1 + at[D + 1] * s2 + at[K + 1] * s3, c, each); }
        } else put(at[P], at[P + 1], c, v);
      }
    }
  }
  return { light: out, w: bw, h: bh };
}
