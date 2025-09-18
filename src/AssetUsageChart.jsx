import React, { useState, useEffect, useRef } from 'react';
import { Column } from '@ant-design/plots';
import { Card, Slider } from 'antd';
import EmptyImage from "./noData.svg";

const App = () => {
  const [data, setData] = useState([]);
  const [xField, setXField] = useState('');
  const [yField, setYField] = useState('');
  const [sliderValue, setSliderValue] = useState([0, 100]); // Initial range for the slider
  const allIds = useRef();

  useEffect(() => {
    fetchIds().then(() => {
      fetchData();
    });
  }, []);

  async function fetchIds() {
    let kf = window.kf;
    let fetchKFIds = {
      intangibleDataformId: await kf.app.getVariable("intangible_dataform_id"),
      intangibleReportId: await kf.app.getVariable("intangible_usage_percent_report_id"),
    };

    if (Object.values(fetchKFIds).some((value) => value === '' || value === null || value === undefined)) {
      try {
        const dataForm_list = kf.api(`/flow/2/${kf.account._id}/form?_application_id=${kf.app._id}`);
        const dataFormResp = await dataForm_list;

        const idStruct = {
          dataFormId: dataFormResp,
        };

        const intangibleDataformId = idStruct.dataFormId.find((itm) => itm.Name === "Intangible Asset Master")._id;

        const requests = [
          kf.api(`/flow/2/${kf.account._id}/form/${intangibleDataformId}/report?_application_id=${kf.app._id}`),
        ];

        const [intangible_dataform_list] = await Promise.all(requests);

        const intangibleResp = await intangible_dataform_list;

        const intangibleReportId = intangibleResp.find((itm) => itm.Name === "Asset Usage %")._id;

        const fetchedIds = {
          intangibleDataformId: intangibleDataformId,
          intangibleReportId: intangibleReportId,
        };

        kf.app.setVariable({
          "intangible_dataform_id": intangibleDataformId,
          "intangible_usage_percent_report_id": intangibleReportId,
        });
        allIds.current = fetchedIds;
        return fetchedIds;
      } catch (error) {
        console.error("Fetch Ids error:", error);
      }
    } else {
      allIds.current = fetchKFIds;
    }
  }

  const fetchData = async () => {
    let kf = window.kf;
    const formIds = allIds.current;
    const endpoint = `/form-report/2/${kf.account._id}/${formIds.intangibleDataformId}/${formIds.intangibleReportId}?apply_preference=true&_application_id=${kf.app._id}`;

    const headers = new Headers({
      "X-Access-Key-Id": "Akd0ce21f9-a691-48a2-b662-13b088074886",
      "X-Access-Key-Secret": "KLIQwUYLXV5KR0lEzTx1eHVMQL1LUP02waaB9A2x48jwxUuFqc5gw3gWqEr66gABLT4uxC3aweTuCKCrVdlzg",
    });

    const response = await kf.api(endpoint, {
      headers: {
        "content-type": "application/json",
      },
    });

    const jsonData = await response;
    const dataProperty = jsonData.Data;
    setData(dataProperty);

    // Dynamically set x and y fields based on the data
    if (dataProperty.length > 0) {
      const firstDataItem = dataProperty[0];
      const columnNames = Object.keys(firstDataItem);
      setXField(columnNames[0]); // Set xField to the first column name
      setYField(columnNames[1]); // Set yField to the second column name
    }
  };

  const separatorLineStyle = {
    height: '1px',
    backgroundColor: '#ddd',
    margin: '16px 0',
    marginLeft: '-50px',
  };
  const cardHeadStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    textAlign: 'left',
  };
  const titleStyle = {
    fontWeight: '600',
    fontSize: '13px',
    marginBottom: '15px', // Add margin to move the title down slightly
    marginTop: '15px', // Add margin to the top
    marginLeft: '24px', // Add margin to the left
  };

  const handleSliderChange = (value) => {
    setSliderValue(value);
  };

  const columnConfig = {
    data,
    xField: xField,
    yField: yField,
    color: "#003C9C",
    // label: {
    //   position: 'middle',
    //   style: {
    //     fill: '#fff',
    //   },
    //   visible: false,
    // },
    
    xAxis: {
      label: {
        autoHide: false,
        rotate: false,
        formatter: (text) => {
          const characterLimit = 12;

          if (text.length > characterLimit) {
            const lines = text.split(' ');
            return lines.join('\n');
          }

          return text;
        },
      },
    },
    yAxis: {
      label: {
        formatter: (v) => `${v}%`,
      },
    },
    columnStyle: {
      widthRatio: 0.5,
    },
    meta: {
      [yField]: {
        alias: 'Usage Percentage',
      },
    },
    slider: {
      start: 0.1,
      end: 0.95,
      formatter: (v) => ``,
      onChange: handleSliderChange,
    },
  };

  const emptyText = (
    <div>
      <img src={EmptyImage} style={{ marginLeft: '47%' }} alt="Empty" />
      <p
        style={{
          fontSize: '13px',
          color: '#BAC2CB',
          marginLeft: '51%',
        }}
      >
        No data available
      </p>
    </div>
  );

  return (
    <div>
      <Card title="ASSETS USAGE" headStyle={cardHeadStyle} style={titleStyle}>
        <div style={separatorLineStyle}></div>
        {data.length > 0 ? (
          <Column {...columnConfig} style={{ height: 295 }} />
        ) : (
          emptyText
        )}
        {/* Add Slider component for controlling the visible range */}
        <Slider
          range
         // defaultValue={sliderValue}
          onChange={handleSliderChange}
          style={{ margin: '20px 0' }}
        />
      </Card>
    </div>
  );
};

export default App;
