require([
  "esri/Map",
  "esri/views/MapView",
  "esri/layers/FeatureLayer",
  "esri/widgets/Home",
  "esri/widgets/BasemapGallery",
  "esri/widgets/Expand",
  "esri/widgets/Locate",
  "esri/widgets/Editor",
  "esri/widgets/DistanceMeasurement2D",
  "esri/widgets/AreaMeasurement2D",
  "esri/widgets/LayerList",
  "esri/widgets/Legend",
  "esri/widgets/Search",
  "esri/widgets/FeatureTable",
  "esri/widgets/CoordinateConversion",
  "esri/widgets/Print",
  "esri/Graphic",
  "esri/geometry/Point",
  "esri/core/reactiveUtils"
], function (
  Map,
  MapView,
  FeatureLayer,
  Home,
  BasemapGallery,
  Expand,
  Locate,
  Editor,
  DistanceMeasurement2D,
  AreaMeasurement2D,
  LayerList,
  Legend,
  Search,
  FeatureTable,
  CoordinateConversion,
  Print,
  Graphic,
  Point,
  reactiveUtils
) {

  const PORTAL_URL = "https://www.arcgis.com";
  const PORTAL_ITEM_ID = "8b408459461f40d2b4a09ac81983c48c";
  const ROAD_LAYER_ID = 0;
  const BAYS_LAYER_ID = 1;
  const PRINT_SERVICE_URL = "https://utility.arcgisonline.com/ArcGIS/rest/services/Utilities/PrintingTools/GPServer/Export%20Web%20Map%20Task";

  const statusBar = document.getElementById("statusBar");
  const tableTitle = document.getElementById("tableTitle");
  const activeLayerBadge = document.getElementById("activeLayerBadge");
  const selectedCountBadge = document.getElementById("selectedCountBadge");

  const chkRoad = document.getElementById("chkRoad");
  const chkBays = document.getElementById("chkBays");
  const radioRoad = document.getElementById("radioRoad");
  const radioBays = document.getElementById("radioBays");
  const splitViewChk = document.getElementById("splitViewChk");

  const roadTablePanel = document.getElementById("roadTablePanel");
  const baysTablePanel = document.getElementById("baysTablePanel");
  const emptyTablePanel = document.getElementById("emptyTablePanel");
  const tableLayout = document.getElementById("tableLayout");

  const queryLayerSelect = document.getElementById("queryLayerSelect");
  const queryFieldSelect = document.getElementById("queryFieldSelect");
  const queryOperatorSelect = document.getElementById("queryOperatorSelect");
  const queryValueInput = document.getElementById("queryValueInput");
  const sqlWhereInput = document.getElementById("sqlWhereInput");

  const xInput = document.getElementById("xInput");
  const yInput = document.getElementById("yInput");

  const editorInfo = document.getElementById("editorInfo");
  const editorFields = document.getElementById("editorFields");
  const saveAttributesBtn = document.getElementById("saveAttributesBtn");

  const createInfo = document.getElementById("createInfo");
  const createFields = document.getElementById("createFields");
  const addNewRowBtn = document.getElementById("addNewRowBtn");

  const contentArea = document.getElementById("contentArea");
  const toggleAttributePanelsBtn = document.getElementById("toggleAttributePanelsBtn");

  const map = new Map({
    basemap: "streets-vector"
  });

  const view = new MapView({
    container: "viewDiv",
    map,
    center: [54.3773, 24.4539],
    zoom: 13,
    popup: {
      dockEnabled: true,
      dockOptions: {
        breakpoint: false,
        position: "top-right"
      }
    }
  });
  
  let roadLayer = null;
  let baysLayer = null;
  let roadTable = null;
  let baysTable = null;
  let manualGraphics = [];
  let currentQueryMode = "simple";
  let aiCollapsed = false;
  let attributePanelsMinimized = false;

  function setStatus(msg) {
    statusBar.textContent = "Status: " + msg;
  }

  function setActiveBadge(key) {
    if (key === "road") {
      activeLayerBadge.className = "active-layer-badge road";
      activeLayerBadge.textContent = "Active: Road_Edges";
    } else if (key === "bays") {
      activeLayerBadge.className = "active-layer-badge bays";
      activeLayerBadge.textContent = "Active: Mawaqif_Bays";
    } else {
      activeLayerBadge.className = "active-layer-badge none";
      activeLayerBadge.textContent = "Active: None";
    }
  }

  function setMainTitle(text) {
    tableTitle.textContent = text;
  }

  function clearGraphics() {
    manualGraphics.forEach(g => view.graphics.remove(g));
    manualGraphics = [];
  }

  function getLayerByKey(key) {
    if (key === "road") return roadLayer;
    if (key === "bays") return baysLayer;
    return null;
  }

  function getTableByKey(key) {
    if (key === "road") return roadTable;
    if (key === "bays") return baysTable;
    return null;
  }

  function getActiveLayerKey() {
    if (radioRoad.checked) return "road";
    if (radioBays.checked) return "bays";
    return null;
  }

  function getActiveLayer() {
    return getLayerByKey(getActiveLayerKey());
  }

  function toggleAttributePanels() {
    attributePanelsMinimized = !attributePanelsMinimized;
    contentArea.classList.toggle("attribute-panels-minimized", attributePanelsMinimized);
    toggleAttributePanelsBtn.textContent = attributePanelsMinimized
      ? "Restore Attribute Panels"
      : "Minimize Attribute Panels";
    setTimeout(() => view.resize(), 100);
  }

  function buildRoadLayer() {
    return new FeatureLayer({
      portalItem: {
        id: PORTAL_ITEM_ID,
        portal: { url: PORTAL_URL }
      },
      layerId: ROAD_LAYER_ID,
      title: "Road_Edges",
      outFields: ["*"],
      renderer: {
        type: "simple",
        symbol: {
          type: "simple-line",
          color: [37, 99, 235, 1],
          width: 2.5
        }
      },
      popupTemplate: {
        title: "Road_Edges - FID: {FID}",
        content: [{
          type: "fields",
          fieldInfos: [
            { fieldName: "FID", label: "FID" },
            { fieldName: "Remarks", label: "Remarks" },
            { fieldName: "Mission_ID", label: "Mission_ID" },
            { fieldName: "Layer", label: "Layer" },
            { fieldName: "Status", label: "Status" },
            { fieldName: "LC_Status", label: "LC_Status" },
            { fieldName: "Survey_Dat", label: "Survey_Dat" },
            { fieldName: "Data_Sourc", label: "Data_Sourc" },
            { fieldName: "GlobalID", label: "GlobalID" },
            { fieldName: "ADMIN_ID", label: "ADMIN_ID" },
            { fieldName: "Updation", label: "Updation" },
            { fieldName: "Shape_Leng", label: "Shape_Leng" },
            { fieldName: "Shape__Length", label: "Shape__Length" }
          ]
        }]
      }
    });
  }

  function buildBaysLayer() {
    return new FeatureLayer({
      portalItem: {
        id: PORTAL_ITEM_ID,
        portal: { url: PORTAL_URL }
      },
      layerId: BAYS_LAYER_ID,
      title: "Mawaqif_Bays",
      outFields: ["*"],
      renderer: {
        type: "simple",
        symbol: {
          type: "simple-fill",
          color: [15, 118, 110, 0.18],
          outline: { color: [15, 118, 110, 1], width: 1.5 }
        }
      },
      popupTemplate: {
        title: "Mawaqif_Bays - FID: {FID}",
        content: [{
          type: "fields",
          fieldInfos: [
            { fieldName: "FID", label: "FID" },
            { fieldName: "MISSION_ID", label: "MISSION_ID" },
            { fieldName: "TYPE", label: "TYPE" },
            { fieldName: "CAPACITY", label: "CAPACITY" },
            { fieldName: "REMARK", label: "REMARK" },
            { fieldName: "DATA_SOURC", label: "DATA_SOURC" },
            { fieldName: "STATUS", label: "STATUS" },
            { fieldName: "LC_STATUS", label: "LC_STATUS" },
            { fieldName: "SURVEY_DAT", label: "SURVEY_DAT" },
            { fieldName: "STATUS_VER", label: "STATUS_VER" },
            { fieldName: "VERSION_DA", label: "VERSION_DA" },
            { fieldName: "GLOBALID", label: "GLOBALID" },
            { fieldName: "SECTOR_NO", label: "SECTOR_NO" },
            { fieldName: "MONTH_", label: "MONTH_" },
            { fieldName: "STATUS_1", label: "STATUS_1" },
            { fieldName: "DISPLAY", label: "DISPLAY" },
            { fieldName: "DISPLAY_AR", label: "DISPLAY_AR" },
            { fieldName: "ST_NAME_AR", label: "ST_NAME_AR" },
            { fieldName: "MONTH_AR", label: "MONTH_AR" },
            { fieldName: "STATUS_AR", label: "STATUS_AR" },
            { fieldName: "LAYER", label: "LAYER" },
            { fieldName: "ADMIN_ID", label: "ADMIN_ID" },
            { fieldName: "Angle", label: "Angle" },
            { fieldName: "Configrati", label: "Configrati" },
            { fieldName: "Remarks", label: "Remarks" },
            { fieldName: "Shape_Area", label: "Shape_Area" },
            { fieldName: "Shape__Length", label: "Shape__Length" }
          ]
        }]
      }
    });
  }

  function buildTable(layer, containerId) {
    return new FeatureTable({
      view,
      layer,
      container: containerId,
      visibleElements: {
        menu: true,
        selectionColumn: true,
        columnMenus: true
      },
      highlightOnRowSelectEnabled: true,
      returnGeometryEnabled: true,
      paginationEnabled: true
    });
  }

  function applyLayerVisibility() {
    if (roadLayer) roadLayer.visible = chkRoad.checked;
    if (baysLayer) baysLayer.visible = chkBays.checked;
  }

  function syncRadioAvailability() {
    radioRoad.disabled = !chkRoad.checked;
    radioBays.disabled = !chkBays.checked;
  }

  function setActiveLayerByKey(key) {
    radioRoad.checked = key === "road";
    radioBays.checked = key === "bays";
    setActiveBadge(key);
    refreshSelectedCountBadge();
    loadEditorForCurrentSelection();
    renderCreateForm();
  }

  function ensureValidActiveLayer() {
    const roadVisible = chkRoad.checked;
    const baysVisible = chkBays.checked;
    const activeKey = getActiveLayerKey();

    if (!roadVisible && !baysVisible) {
      radioRoad.checked = false;
      radioBays.checked = false;
      setActiveBadge(null);
      return null;
    }

    if (activeKey === "road" && roadVisible) return "road";
    if (activeKey === "bays" && baysVisible) return "bays";

    if (roadVisible) {
      setActiveLayerByKey("road");
      return "road";
    }

    if (baysVisible) {
      setActiveLayerByKey("bays");
      return "bays";
    }

    return null;
  }

  function clearTableSelection(table) {
    if (!table) return;
    table.highlightIds.removeAll();
    table.filterBySelectionEnabled = false;
    refreshSelectedCountBadge();
    loadEditorForCurrentSelection();
  }

  function getSelectedObjectIds(table) {
    const ids = [];
    if (!table) return ids;
    table.highlightIds.forEach(id => ids.push(id));
    return ids;
  }

  function highlightTableRows(table, objectIds) {
    if (!table) return;
    table.highlightIds.removeAll();
    objectIds.forEach(id => table.highlightIds.add(id));
    table.filterBySelectionEnabled = objectIds.length > 0;
    refreshSelectedCountBadge();
    loadEditorForCurrentSelection();
  }

  function refreshSelectedCountBadge() {
    const table = getCurrentExportTable();
    const count = table ? getSelectedObjectIds(table).length : 0;
    selectedCountBadge.textContent = `Selected: ${count}`;
  }

  function renderEmptyEditor(message) {
    editorInfo.textContent = message;
    editorFields.innerHTML = "";
  }

  function formatDateTimeLocal(value) {
    if (value == null) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
  }

  function isNumericField(type) {
    return ["small-integer", "integer", "single", "double", "long"].includes(type);
  }

  function buildFieldInput(field, value = "", prefix = "edit") {
    const wrapper = document.createElement("div");
    wrapper.className = "attribute-editor-field";

    const label = document.createElement("label");
    label.textContent = `${field.alias || field.name} (${field.name})`;

    let input;
    if (field.type === "date") {
      input = document.createElement("input");
      input.type = "datetime-local";
      input.value = value ? formatDateTimeLocal(value) : "";
    } else if (isNumericField(field.type)) {
      input = document.createElement("input");
      input.type = "number";
      input.step = "any";
      input.value = value == null ? "" : value;
    } else {
      input = document.createElement("input");
      input.type = "text";
      input.value = value == null ? "" : value;
    }

    input.dataset.fieldName = field.name;
    input.dataset.fieldType = field.type;
    input.dataset.prefix = prefix;

    wrapper.appendChild(label);
    wrapper.appendChild(input);
    return wrapper;
  }

  async function loadEditorForCurrentSelection() {
    const table = getCurrentExportTable();
    if (!table) {
      renderEmptyEditor("Select one row to edit");
      return;
    }

    const ids = getSelectedObjectIds(table);
    if (ids.length !== 1) {
      renderEmptyEditor("Select exactly one row to edit");
      return;
    }

    const result = await table.layer.queryFeatures({
      objectIds: ids,
      outFields: ["*"],
      returnGeometry: true
    });

    if (!result.features.length) {
      renderEmptyEditor("Selected row could not be loaded");
      return;
    }

    const feature = result.features[0];
    const layer = table.layer;
    const editableFields = layer.fields.filter(f =>
      f.editable === true &&
      f.type !== "oid" &&
      f.type !== "geometry" &&
      f.name.toLowerCase() !== layer.objectIdField.toLowerCase()
    );

    editorInfo.textContent = `${layer.title} | Object ID: ${ids[0]}`;
    editorFields.innerHTML = "";

    editableFields.forEach(field => {
      editorFields.appendChild(buildFieldInput(field, feature.attributes[field.name], "edit"));
    });
  }

  function renderCreateForm() {
    const layer = getActiveLayer();
    if (!layer) {
      createInfo.textContent = "Select an active layer first";
      createFields.innerHTML = "";
      return;
    }

    const creatableFields = layer.fields.filter(f =>
      f.editable === true &&
      f.type !== "oid" &&
      f.type !== "geometry" &&
      f.name.toLowerCase() !== layer.objectIdField.toLowerCase()
    );

    createInfo.textContent = `${layer.title} | Enter values for a new row`;
    createFields.innerHTML = "";

    creatableFields.forEach(field => {
      createFields.appendChild(buildFieldInput(field, "", "create"));
    });
  }

  async function saveEditedAttributes() {
    const table = getCurrentExportTable();
    if (!table) {
      setStatus("No active table available for editing");
      return;
    }

    const ids = getSelectedObjectIds(table);
    if (ids.length !== 1) {
      setStatus("Please select exactly one row to edit");
      return;
    }

    const layer = table.layer;
    const objectId = ids[0];

    const queryResult = await layer.queryFeatures({
      objectIds: [objectId],
      outFields: ["*"],
      returnGeometry: true
    });

    if (!queryResult.features.length) {
      setStatus("Could not load selected feature for editing");
      return;
    }

    const feature = queryResult.features[0];
    const inputs = editorFields.querySelectorAll("input");

    inputs.forEach(input => {
      const fieldName = input.dataset.fieldName;
      const fieldType = input.dataset.fieldType;
      const raw = input.value;

      if (raw === "") {
        feature.attributes[fieldName] = null;
        return;
      }

      if (fieldType === "date") {
        const dt = new Date(raw);
        feature.attributes[fieldName] = Number.isNaN(dt.getTime()) ? null : dt.getTime();
      } else if (isNumericField(fieldType)) {
        feature.attributes[fieldName] = Number(raw);
      } else {
        feature.attributes[fieldName] = raw;
      }
    });

    try {
      const editResult = await layer.applyEdits({
        updateFeatures: [feature]
      });

      if (editResult.updateFeatureResults && editResult.updateFeatureResults.length) {
        const res = editResult.updateFeatureResults[0];
        if (res.error) {
          console.error(res.error);
          setStatus("Save failed: " + (res.error.message || "Unknown error"));
          return;
        }
      }

      layer.refresh();
      highlightTableRows(table, [objectId]);
      await loadEditorForCurrentSelection();
      setStatus("Attribute values saved successfully");
    } catch (error) {
      console.error(error);
      setStatus("Save failed. Check edit permissions on the feature service.");
    }
  }

  async function createNewRow() {
    const layer = getActiveLayer();
    if (!layer) {
      setStatus("No active layer available for create");
      return;
    }

    const attrs = {};
    const inputs = createFields.querySelectorAll("input");

    inputs.forEach(input => {
      const fieldName = input.dataset.fieldName;
      const fieldType = input.dataset.fieldType;
      const raw = input.value;

      if (raw === "") {
        attrs[fieldName] = null;
        return;
      }

      if (fieldType === "date") {
        const dt = new Date(raw);
        attrs[fieldName] = Number.isNaN(dt.getTime()) ? null : dt.getTime();
      } else if (isNumericField(fieldType)) {
        attrs[fieldName] = Number(raw);
      } else {
        attrs[fieldName] = raw;
      }
    });

    const newFeature = { attributes: attrs };

    try {
      const addResult = await layer.applyEdits({
        addFeatures: [newFeature]
      });

      if (addResult.addFeatureResults && addResult.addFeatureResults.length) {
        const res = addResult.addFeatureResults[0];
        if (res.error) {
          console.error(res.error);
          setStatus("Add new row failed: " + (res.error.message || "Unknown error"));
          return;
        }
      }

      layer.refresh();
      createFields.querySelectorAll("input").forEach(i => i.value = "");
      setStatus("New row added successfully");
    } catch (error) {
      console.error(error);
      setStatus("Add new row failed. Check add/edit permissions and geometry requirements.");
    }
  }

  async function deleteSelectedRows(table) {
    if (!table) {
      setStatus("No active table found");
      return;
    }

    const ids = getSelectedObjectIds(table);
    if (!ids.length) {
      setStatus("Please select row(s) in the attribute table first");
      return;
    }

    const ok = window.confirm(`Are you sure you want to delete ${ids.length} selected row(s)?`);
    if (!ok) return;

    try {
      const queryResult = await table.layer.queryFeatures({
        objectIds: ids,
        outFields: ["*"],
        returnGeometry: false
      });

      if (!queryResult.features.length) {
        setStatus("No selected rows found for delete");
        return;
      }

      const deleteResult = await table.layer.applyEdits({
        deleteFeatures: queryResult.features
      });

      const results = deleteResult.deleteFeatureResults || [];
      const failed = results.filter(r => r.error);
      const successCount = results.length - failed.length;

      table.layer.refresh();
      clearGraphics();
      clearTableSelection(roadTable);
      clearTableSelection(baysTable);
      updateTableLayout();
      renderEmptyEditor("Select one row to edit");
      refreshSelectedCountBadge();

      if (failed.length) {
        console.error(failed);
        setStatus(`${successCount} row(s) deleted, ${failed.length} failed`);
      } else {
        setStatus(`${successCount} selected row(s) deleted successfully`);
      }
    } catch (error) {
      console.error(error);
      setStatus("Delete failed. Check delete permissions on the feature service.");
    }
  }

  function getCurrentExportTable() {
    const splitMode = splitViewChk.checked;

    if (!splitMode) {
      const activeKey = getActiveLayerKey();
      return getTableByKey(activeKey);
    }

    const activeKey = getActiveLayerKey();
    if (activeKey === "road" && chkRoad.checked) return roadTable;
    if (activeKey === "bays" && chkBays.checked) return baysTable;
    if (chkRoad.checked) return roadTable;
    if (chkBays.checked) return baysTable;

    return null;
  }

  function showNoTable() {
    roadTablePanel.classList.add("hidden-panel");
    baysTablePanel.classList.add("hidden-panel");
    emptyTablePanel.classList.remove("hidden-panel");
    setMainTitle("Attribute Table - No Active Layer");
    setActiveBadge(null);
    selectedCountBadge.textContent = "Selected: 0";
    renderEmptyEditor("Select one row to edit");
    createFields.innerHTML = "";
    createInfo.textContent = "Select an active layer first";
  }

  function updateTableLayout() {
    const splitMode = splitViewChk.checked;
    const roadVisible = chkRoad.checked;
    const baysVisible = chkBays.checked;
    const activeKey = ensureValidActiveLayer();

    roadTablePanel.classList.add("hidden-panel");
    baysTablePanel.classList.add("hidden-panel");
    emptyTablePanel.classList.add("hidden-panel");

    if (!roadVisible && !baysVisible) {
      showNoTable();
      setStatus("Both layers are OFF");
      return;
    }

    if (splitMode) {
      tableLayout.classList.remove("single-mode");
      tableLayout.classList.add("split-mode");

      if (roadVisible) roadTablePanel.classList.remove("hidden-panel");
      if (baysVisible) baysTablePanel.classList.remove("hidden-panel");

      if (roadVisible && baysVisible) {
        setMainTitle("Attribute Tables - Road_Edges | Mawaqif_Bays");
      } else if (roadVisible) {
        setMainTitle("Attribute Table - Road_Edges");
      } else {
        setMainTitle("Attribute Table - Mawaqif_Bays");
      }

      refreshSelectedCountBadge();
      loadEditorForCurrentSelection();
      renderCreateForm();
      return;
    }

    tableLayout.classList.remove("split-mode");
    tableLayout.classList.add("single-mode");

    if (activeKey === "road") {
      roadTablePanel.classList.remove("hidden-panel");
      setMainTitle("Attribute Table - Road_Edges");
    } else if (activeKey === "bays") {
      baysTablePanel.classList.remove("hidden-panel");
      setMainTitle("Attribute Table - Mawaqif_Bays");
    }

    refreshSelectedCountBadge();
    loadEditorForCurrentSelection();
    renderCreateForm();
  }

  function syncUiAndTables() {
    applyLayerVisibility();
    syncRadioAvailability();
    updateTableLayout();
  }

  function forceRadioSwitchTable() {
    const key = getActiveLayerKey();
    if (!key) {
      showNoTable();
      return;
    }

    if (key === "road" && !chkRoad.checked) return;
    if (key === "bays" && !chkBays.checked) return;

    updateTableLayout();
    setStatus("Table switched to " + (key === "road" ? "Road_Edges" : "Mawaqif_Bays"));
  }

  function populateQueryFields(layer) {
    queryFieldSelect.innerHTML = "";
    if (!layer) return;

    const fields = layer.fields.filter(f => !["Shape", "OBJECTID"].includes(f.name));
    fields.forEach(field => {
      const option = document.createElement("option");
      option.value = field.name;
      option.textContent = `${field.name} (${field.type})`;
      queryFieldSelect.appendChild(option);
    });
  }

  function buildWhere(layer, fieldName, operator, rawValue) {
    const field = layer.fields.find(f => f.name === fieldName);
    if (!field) return "1=0";

    if (isNumericField(field.type)) {
      return `${fieldName} ${operator} ${Number(rawValue)}`;
    }

    const safe = String(rawValue).replace(/'/g, "''");
    return `${fieldName} ${operator} '${safe}'`;
  }

  function createSelectionGraphic(feature, geometryType) {
    if (geometryType === "polygon") {
      return new Graphic({
        geometry: feature.geometry,
        attributes: feature.attributes,
        symbol: {
          type: "simple-fill",
          color: [255, 196, 0, 0.22],
          outline: { color: [255, 140, 0, 1], width: 2.2 }
        }
      });
    }

    return new Graphic({
      geometry: feature.geometry,
      attributes: feature.attributes,
      symbol: {
        type: "simple-line",
        color: [255, 140, 0, 1],
        width: 4
      }
    });
  }

  async function runQuery(layer, where) {
    try {
      if (!layer) {
        setStatus("No layer selected for query");
        return;
      }

      setStatus("Running query on " + layer.title);
      clearGraphics();

      const result = await layer.queryFeatures({
        where,
        outFields: ["*"],
        returnGeometry: true
      });

      if (!result.features.length) {
        setStatus("No records found");
        return;
      }

      const ids = [];

      result.features.forEach(feature => {
        const g = createSelectionGraphic(feature, layer.geometryType);
        view.graphics.add(g);
        manualGraphics.push(g);
        ids.push(feature.attributes[layer.objectIdField]);
      });

      if (layer === roadLayer) {
        chkRoad.checked = true;
        setActiveLayerByKey("road");
        highlightTableRows(roadTable, ids);
        clearTableSelection(baysTable);
      } else {
        chkBays.checked = true;
        setActiveLayerByKey("bays");
        highlightTableRows(baysTable, ids);
        clearTableSelection(roadTable);
      }

      syncUiAndTables();
      await view.goTo(result.features);
      setStatus(result.features.length + " feature(s) selected");
    } catch (err) {
      console.error(err);
      setStatus("Query failed");
    }
  }

  async function zoomToLayer(layer) {
    if (!layer) return;
    const ext = await layer.queryExtent();
    if (ext && ext.extent) {
      await view.goTo(ext.extent.expand(1.2));
    }
  }

  async function zoomToSelectedInTable(table) {
    if (!table) {
      setStatus("Table not loaded");
      return;
    }

    const ids = getSelectedObjectIds(table);
    if (!ids.length) {
      setStatus("No selected rows to zoom");
      return;
    }

    const result = await table.layer.queryFeatures({
      objectIds: ids,
      outFields: ["*"],
      returnGeometry: true
    });

    if (result.features.length) {
      await view.goTo(result.features);
      setStatus("Zoomed to selected table feature(s)");
    }
  }

  async function exportSelectedRowsToCsv(table, fallbackName) {
    if (!table) {
      setStatus("No active table found");
      return;
    }

    const ids = getSelectedObjectIds(table);
    if (!ids.length) {
      setStatus("Please select row(s) in the attribute table first");
      return;
    }

    const result = await table.layer.queryFeatures({
      objectIds: ids,
      outFields: ["*"],
      returnGeometry: false
    });

    if (!result.features.length) {
      setStatus("No selected rows found for export");
      return;
    }

    const fields = table.layer.fields.map(f => f.name);
    const rows = [fields.join(",")];

    result.features.forEach(feature => {
      const row = fields.map(fieldName => {
        const val = feature.attributes[fieldName];
        const safe = val == null ? "" : String(val).replace(/"/g, '""');
        return `"${safe}"`;
      });
      rows.push(row.join(","));
    });

    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fallbackName || table.layer.title}_Selected.csv`;
    a.click();
    URL.revokeObjectURL(url);

    setStatus(`${ids.length} selected row(s) exported to CSV`);
  }

  async function goToXY() {
    const x = Number(xInput.value);
    const y = Number(yInput.value);
    if (isNaN(x) || isNaN(y)) return;

    await view.goTo({ center: [x, y], zoom: 18 });

    const pt = new Graphic({
      geometry: new Point({ longitude: x, latitude: y }),
      symbol: {
        type: "simple-marker",
        style: "circle",
        color: [220, 38, 38, 0.95],
        size: 11,
        outline: { color: [255,255,255,1], width: 1.5 }
      }
    });

    view.graphics.add(pt);
    manualGraphics.push(pt);
  }

  function addAiMessage(text, role) {
    const div = document.createElement("div");
    div.className = `ai-msg ${role}`;
    div.textContent = text;
    document.getElementById("aiPanelBody").appendChild(div);
  }

  async function handleAi() {
    const input = document.getElementById("aiInput");
    const text = input.value.trim();
    if (!text) return;

    addAiMessage(text, "user");
    input.value = "";
    const cmd = text.toLowerCase();

    if (cmd.includes("load road table")) {
      if (!chkRoad.checked) return addAiMessage("Road_Edges is turned off.", "bot");
      setActiveLayerByKey("road");
      forceRadioSwitchTable();
      addAiMessage("Loaded Road_Edges table", "bot");
      return;
    }

    if (cmd.includes("load bays table")) {
      if (!chkBays.checked) return addAiMessage("Mawaqif_Bays is turned off.", "bot");
      setActiveLayerByKey("bays");
      forceRadioSwitchTable();
      addAiMessage("Loaded Mawaqif_Bays table", "bot");
      return;
    }

    if (cmd.includes("zoom to road")) {
      if (!chkRoad.checked) return addAiMessage("Road_Edges is turned off.", "bot");
      await zoomToLayer(roadLayer);
      addAiMessage("Zoomed to Road_Edges", "bot");
      return;
    }

    if (cmd.includes("zoom to bays") || cmd.includes("zoom to mawaqif")) {
      if (!chkBays.checked) return addAiMessage("Mawaqif_Bays is turned off.", "bot");
      await zoomToLayer(baysLayer);
      addAiMessage("Zoomed to Mawaqif_Bays", "bot");
      return;
    }

    if (cmd.startsWith("go to ")) {
      const coords = cmd.replace("go to ", "").split(",");
      if (coords.length === 2) {
        const x = Number(coords[0].trim());
        const y = Number(coords[1].trim());
        if (!isNaN(x) && !isNaN(y)) {
          xInput.value = x;
          yInput.value = y;
          await goToXY();
          addAiMessage(`Moved to ${x}, ${y}`, "bot");
          return;
        }
      }
    }

    addAiMessage("Command not recognized", "bot");
  }

  function toggleTheme() {
    document.body.classList.toggle("dark-theme");
    document.body.classList.toggle("light-theme");
  }

  function setupTableContextMenus() {
    document.getElementById("roadTableDiv").addEventListener("contextmenu", async (e) => {
      e.preventDefault();
      await zoomToSelectedInTable(roadTable);
    });

    document.getElementById("baysTableDiv").addEventListener("contextmenu", async (e) => {
      e.preventDefault();
      await zoomToSelectedInTable(baysTable);
    });
  }

  function bindTableSelectionWatchers() {
    reactiveUtils.watch(
      () => roadTable ? roadTable.highlightIds.toArray().join(",") : "",
      () => {
        if (getSelectedObjectIds(roadTable).length > 0 && chkRoad.checked) {
          setActiveLayerByKey("road");
        }
        refreshSelectedCountBadge();
        loadEditorForCurrentSelection();
      }
    );

    reactiveUtils.watch(
      () => baysTable ? baysTable.highlightIds.toArray().join(",") : "",
      () => {
        if (getSelectedObjectIds(baysTable).length > 0 && chkBays.checked) {
          setActiveLayerByKey("bays");
        }
        refreshSelectedCountBadge();
        loadEditorForCurrentSelection();
      }
    );
  }

  function showNoTable() {
    roadTablePanel.classList.add("hidden-panel");
    baysTablePanel.classList.add("hidden-panel");
    emptyTablePanel.classList.remove("hidden-panel");
    setMainTitle("Attribute Table - No Active Layer");
    setActiveBadge(null);
    selectedCountBadge.textContent = "Selected: 0";
    renderEmptyEditor("Select one row to edit");
    createFields.innerHTML = "";
    createInfo.textContent = "Select an active layer first";
  }

  function updateTableLayout() {
    const splitMode = splitViewChk.checked;
    const roadVisible = chkRoad.checked;
    const baysVisible = chkBays.checked;
    const activeKey = ensureValidActiveLayer();

    roadTablePanel.classList.add("hidden-panel");
    baysTablePanel.classList.add("hidden-panel");
    emptyTablePanel.classList.add("hidden-panel");

    if (!roadVisible && !baysVisible) {
      showNoTable();
      setStatus("Both layers are OFF");
      return;
    }

    if (splitMode) {
      tableLayout.classList.remove("single-mode");
      tableLayout.classList.add("split-mode");

      if (roadVisible) roadTablePanel.classList.remove("hidden-panel");
      if (baysVisible) baysTablePanel.classList.remove("hidden-panel");

      if (roadVisible && baysVisible) {
        setMainTitle("Attribute Tables - Road_Edges | Mawaqif_Bays");
      } else if (roadVisible) {
        setMainTitle("Attribute Table - Road_Edges");
      } else {
        setMainTitle("Attribute Table - Mawaqif_Bays");
      }

      refreshSelectedCountBadge();
      loadEditorForCurrentSelection();
      renderCreateForm();
      return;
    }

    tableLayout.classList.remove("split-mode");
    tableLayout.classList.add("single-mode");

    if (activeKey === "road") {
      roadTablePanel.classList.remove("hidden-panel");
      setMainTitle("Attribute Table - Road_Edges");
    } else if (activeKey === "bays") {
      baysTablePanel.classList.remove("hidden-panel");
      setMainTitle("Attribute Table - Mawaqif_Bays");
    }

    refreshSelectedCountBadge();
    loadEditorForCurrentSelection();
    renderCreateForm();
  }

  function syncUiAndTables() {
    applyLayerVisibility();
    syncRadioAvailability();
    updateTableLayout();
  }

  function forceRadioSwitchTable() {
    const key = getActiveLayerKey();
    if (!key) {
      showNoTable();
      return;
    }

    if (key === "road" && !chkRoad.checked) return;
    if (key === "bays" && !chkBays.checked) return;

    updateTableLayout();
    setStatus("Table switched to " + (key === "road" ? "Road_Edges" : "Mawaqif_Bays"));
  }

  view.when(async () => {
    const home = new Home({ view });
    const basemapGallery = new BasemapGallery({ view });
    const locate = new Locate({ view });
    const editor = new Editor({ view, allowedWorkflows: ["create", "update"] });
    const distanceMeasurement = new DistanceMeasurement2D({ view });
    const areaMeasurement = new AreaMeasurement2D({ view });
    const layerList = new LayerList({ view });
    const legend = new Legend({ view });
    const search = new Search({ view, includeDefaultSources: true });
    const coordinateConversion = new CoordinateConversion({ view });
    const print = new Print({
      view,
      printServiceUrl: PRINT_SERVICE_URL
    });

    view.ui.add(home, "top-left");
    view.ui.add(locate, "top-left");
    view.ui.add(search, "top-right");
    view.ui.add(new Expand({ view, content: basemapGallery, expandIcon: "basemap" }), "top-right");
    view.ui.add(new Expand({ view, content: layerList, expandIcon: "layers" }), "top-right");
    view.ui.add(new Expand({ view, content: legend, expandIcon: "legend" }), "top-right");
    view.ui.add(new Expand({ view, content: editor, expandIcon: "edit" }), "top-right");
    view.ui.add(new Expand({ view, content: distanceMeasurement, expandIcon: "measure" }), "top-right");
    view.ui.add(new Expand({ view, content: areaMeasurement, expandIcon: "measure-area" }), "top-right");
    view.ui.add(new Expand({ view, content: print, expandIcon: "printer" }), "top-right");
    view.ui.add(new Expand({ view, content: coordinateConversion, expandIcon: "map-pin" }), "bottom-left");

    roadLayer = buildRoadLayer();
    baysLayer = buildBaysLayer();

    map.addMany([roadLayer, baysLayer]);
    await Promise.all([roadLayer.load(), baysLayer.load()]);

    roadTable = buildTable(roadLayer, "roadTableDiv");
    baysTable = buildTable(baysLayer, "baysTableDiv");

    applyLayerVisibility();
    syncRadioAvailability();
    populateQueryFields(roadLayer);
    setupTableContextMenus();
    bindTableSelectionWatchers();
    updateTableLayout();
    renderEmptyEditor("Select one row to edit");
    renderCreateForm();

    await zoomToLayer(roadLayer);
    setStatus("Ready");
  });

  view.on("click", async (event) => {
    const hit = await view.hitTest(event);
    const results = hit.results.filter(r => r.graphic && (r.graphic.layer === roadLayer || r.graphic.layer === baysLayer));

    if (!results.length) return;

    const graphic = results[0].graphic;
    const layer = graphic.layer;
    const oid = graphic.attributes[layer.objectIdField];

    if (layer === roadLayer) {
      if (!chkRoad.checked) return;
      setActiveLayerByKey("road");
      highlightTableRows(roadTable, [oid]);
      clearTableSelection(baysTable);
    } else {
      if (!chkBays.checked) return;
      setActiveLayerByKey("bays");
      highlightTableRows(baysTable, [oid]);
      clearTableSelection(roadTable);
    }

    updateTableLayout();
    setStatus("Selected feature from " + layer.title);
  });

  reactiveUtils.when(
    () => view.popup?.selectedFeature,
    () => {
      const feature = view.popup.selectedFeature;
      if (!feature || !feature.layer) return;
      const layer = feature.layer;
      const oid = feature.attributes[layer.objectIdField];

      if (layer === roadLayer && chkRoad.checked) {
        setActiveLayerByKey("road");
        highlightTableRows(roadTable, [oid]);
        clearTableSelection(baysTable);
      } else if (layer === baysLayer && chkBays.checked) {
        setActiveLayerByKey("bays");
        highlightTableRows(baysTable, [oid]);
        clearTableSelection(roadTable);
      }

      updateTableLayout();
    }
  );

  chkRoad.addEventListener("change", syncUiAndTables);
  chkBays.addEventListener("change", syncUiAndTables);

  radioRoad.addEventListener("change", () => {
    if (radioRoad.checked && !radioRoad.disabled) forceRadioSwitchTable();
  });

  radioBays.addEventListener("change", () => {
    if (radioBays.checked && !radioBays.disabled) forceRadioSwitchTable();
  });

  splitViewChk.addEventListener("change", updateTableLayout);

  document.getElementById("loadTableBtn").addEventListener("click", forceRadioSwitchTable);

  document.getElementById("zoomToLayerBtn").addEventListener("click", async () => {
    const layer = getActiveLayer();
    if (layer) await zoomToLayer(layer);
  });

  document.getElementById("clearSelectionBtn").addEventListener("click", () => {
    clearGraphics();
    clearTableSelection(roadTable);
    clearTableSelection(baysTable);
    setStatus("Selection cleared");
  });

  document.getElementById("exportSelectedCsvBtn").addEventListener("click", async () => {
    const table = getCurrentExportTable();
    await exportSelectedRowsToCsv(table, table?.layer?.title || "SelectedRows");
  });

  document.getElementById("deleteSelectedRowsBtn").addEventListener("click", async () => {
    const table = getCurrentExportTable();
    await deleteSelectedRows(table);
  });

  saveAttributesBtn.addEventListener("click", saveEditedAttributes);
  addNewRowBtn.addEventListener("click", createNewRow);

  document.getElementById("queryLayerSelect").addEventListener("change", () => {
    populateQueryFields(getLayerByKey(queryLayerSelect.value));
  });

  document.getElementById("simpleQueryTab").addEventListener("click", () => {
    currentQueryMode = "simple";
    document.getElementById("simpleQueryPanel").classList.remove("hidden");
    document.getElementById("sqlQueryPanel").classList.add("hidden");
    document.getElementById("simpleQueryTab").classList.add("active");
    document.getElementById("sqlQueryTab").classList.remove("active");
  });

  document.getElementById("sqlQueryTab").addEventListener("click", () => {
    currentQueryMode = "sql";
    document.getElementById("simpleQueryPanel").classList.add("hidden");
    document.getElementById("sqlQueryPanel").classList.remove("hidden");
    document.getElementById("simpleQueryTab").classList.remove("active");
    document.getElementById("sqlQueryTab").classList.add("active");
  });

  document.getElementById("runQueryBtn").addEventListener("click", async () => {
    const layer = getLayerByKey(queryLayerSelect.value);
    if (!layer) return;

    if (currentQueryMode === "sql") {
      const where = sqlWhereInput.value.trim();
      if (!where) return;
      await runQuery(layer, where);
      return;
    }

    const field = queryFieldSelect.value;
    const operator = queryOperatorSelect.value;
    const value = queryValueInput.value.trim();
    if (!value) return;

    const where = buildWhere(layer, field, operator, value);
    await runQuery(layer, where);
  });

  document.getElementById("showAllBtn").addEventListener("click", () => {
    clearGraphics();
    clearTableSelection(roadTable);
    clearTableSelection(baysTable);
    updateTableLayout();
    setStatus("Showing all records");
  });

  document.getElementById("goToXYBtn").addEventListener("click", goToXY);
  document.getElementById("toggleDarkModeBtn").addEventListener("click", toggleTheme);
  document.getElementById("toggleLeftPanelBtn").addEventListener("click", () => {
    const panel = document.getElementById("leftPanel");
    panel.style.display = panel.style.display === "none" ? "block" : "none";
  });
  toggleAttributePanelsBtn.addEventListener("click", toggleAttributePanels);

  document.getElementById("sendAiBtn").addEventListener("click", handleAi);
  document.getElementById("aiInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleAi();
  });

  document.getElementById("toggleAiPanelBtn").addEventListener("click", () => {
    aiCollapsed = !aiCollapsed;
    document.getElementById("aiPanelBody").style.display = aiCollapsed ? "none" : "block";
    document.getElementById("aiPanelFooter").style.display = aiCollapsed ? "none" : "grid";
    document.getElementById("aiPanel").style.width = aiCollapsed ? "160px" : "340px";
    document.getElementById("toggleAiPanelBtn").textContent = aiCollapsed ? "+" : "−";
  });
});