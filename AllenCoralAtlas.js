// Day 4 - Allen Coral Atlas
// This is the final script from this module, working with data from the Allen Coral Atlas. We will be running a scenario as if we can only work from the shore, so need to be creative with our approach.
// We will be trying to isolate research stations with high amounts of coral cover

// --- Research Station Locations ---
// Lizard Island
Map.setCenter(145.446, -14.667, 17); 
// Heron Island
Map.setCenter(151.914, -23.441, 17); 
// Hamilton Island
Map.setCenter(148.957, -20.346, 17); 
// Daydream Island
Map.setCenter(148.815, -20.251, 17); 
// Orpheus Island
Map.setCenter(146.499, -18.634, 17); 
// One Tree Island
Map.setCenter(152.091, -23.507, 17); 
// Gump Station
Map.setCenter(-149.826, -17.490, 17); 
// Glover's Reef
Map.setCenter(-87.811, 16.741, 17); 
// Kimberly Station
Map.setCenter(123.009, -16.452, 17); 
// Rat Island
Map.setCenter(113.787, -28.714, 17);

// 10 stations marked out, all in a feature collection
print(researchStations);

// --- ACA operations ---
var ACA = ee.Image("ACA/reef_habitat/v2_0");
print(ACA)
//Map.addLayer(ACA)

// Filter for benthic layer
var benthic = image.select("benthic")
print(benthic)

// Separate coral/algae from other values and isolate the image
var coral = benthic.eq(15).selfMask();
print(coral)
Map.addLayer(coral, {palette: ['red']}, 'Coral/Algae')

// Buffering stations within 800m
var bufferer = function (feature) {
  var buffered = feature.buffer(800)
  return buffered;
}
var bufferedStations = researchStations.map(bufferer) 
print(bufferedStations, 'Buffered Stations')
Map.addLayer(bufferedStations, {color: 'yellow'}, 'Station Limits')

var areaPixels = ee.Image(ee.Image.pixelArea()).updateMask(coral)

// Find the area of coral around the stations
var coralArea = coral 
  .multiply (ee.Image.pixelArea())
  .reduceRegions({
  reducer: ee.Reducer.sum(), 
  collection: bufferedStations,
  scale:5 
});
print(coralArea, 'coral area')
Map.addLayer(coralArea, {palette:['yellow']}, 'Station Coral')
  
// --- Exports/Results ---
Export.table.toDrive({
  collection: coralArea,
  description: 'exportToDrive',
  fileNamePrefix: 'research_stations',
  fileFormat:'CSV'
})