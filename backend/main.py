# © 2025 Jeff. All rights reserved.
# Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import uuid
import subprocess
import json
import os
from pathlib import Path
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from schemas.concrete import (
    ConcreteCalculateRequestSchema,
    ConcreteCalculateResponseSchema,
)
from schemas.electrical import (
    ElectricalCalculateRequestSchema,
    ElectricalCalculateResponseSchema,
)
from schemas.quote import (
    QuoteCalculateRequestSchema,
    CalculationResultSchema,
)
from schemas.rebar import (
    RebarCalculateRequestSchema,
    RebarCalculateResponseSchema,
)
from schemas.roofing import (
    RoofingCalculateRequestSchema,
    RoofingCalculateResponseSchema,
)
from schemas.painting import (
    PaintingCalculateRequestSchema,
    PaintingCalculateResponseSchema,
)
from schemas.finishes import (
    InternalFinishesCalculateRequestSchema,
    InternalFinishesCalculateResponseSchema,
    ExternalFinishesCalculateRequestSchema,
    ExternalFinishesCalculateResponseSchema,
)
from schemas.masonry import (
    MasonryCalculateRequestSchema,
    MasonryCalculateResponseSchema,
)
from services.concrete_calculator import calculate_concrete_batch
from services.electrical_calculator import calculate_electrical_batch
from services.quote_calculator import calculate_quote
from services.rebar_calculator import calculate_rebar_batch
from services.roofing_calculator import calculate_roofing_batch
from services.painting_calculator import calculate_painting_batch
from services.finishes_calculator import (
    calculate_internal_finishes_batch,
    calculate_external_finishes_batch,
)
from services.masonry_calculator import calculate_masonry_batch

app = FastAPI(title="Plan Parser API")

# CORS configuration - allow credentials for cookie-based auth
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:8080",
        "http://localhost:8081",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:8080",
        "http://127.0.0.1:8081",
        "http://192.168.0.100",
        "http://192.168.0.100:5173",
        "http://192.168.0.100:8080",
        "http://192.168.0.100:8081",
    ],
    allow_credentials=True,  # Enable cookie support
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

ALLOWED_EXTENSIONS = {
    'jpg', 'jpeg', 'png', 'webp', 'pdf', 'dwg', 'dxf', 'rvt', 'ifc',
    'pln', 'zip', 'csv', 'xlsx', 'txt'
}

ALLOWED_MIME_TYPES = {
    'image/jpeg', 'image/png', 'image/webp', 'application/pdf',
    'application/acad', 'application/x-acad', 'image/vnd.dwg',
    'image/vnd.dxf', 'application/dxf', 'application/dwg',
    'application/vnd.autodesk.revit', 'model/vnd.ifc',
    'application/octet-stream', 'application/x-twinmotion',
    'application/zip', 'application/x-zip-compressed',
    'text/plain', 'text/csv',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
}

def validate_file_type(filename: str, content_type: str) -> bool:
    """Validate file against allowed extensions and MIME types"""
    if not filename:
        return False
    
    file_ext = filename.split('.')[-1].lower() if '.' in filename else ''
    
    # Check extension
    if file_ext not in ALLOWED_EXTENSIONS:
        return False
    
    # Check MIME type
    if content_type and content_type not in ALLOWED_MIME_TYPES:
        return False
    
    return True

@app.post("/api/plan/upload")
async def parse_plan(file: UploadFile = File(...), bbs_file: UploadFile = File(None)):
    # Validate file type
    print(f"📁 Received file: {file.filename}, Content-Type: {file.content_type}")
    if not validate_file_type(file.filename, file.content_type):
        raise HTTPException(
            status_code=400, 
            detail="Unsupported file type"
        )
    
    # Validate BBS file if provided
    bbs_file_path = None
    if bbs_file and bbs_file.filename:
        print(f"📁 Received BBS file: {bbs_file.filename}, Content-Type: {bbs_file.content_type}")
        if not validate_file_type(bbs_file.filename, bbs_file.content_type):
            raise HTTPException(
                status_code=400, 
                detail="Unsupported BBS file type"
            )
    
    file_id = str(uuid.uuid4())
    file_path = UPLOAD_DIR / f"{file_id}_{file.filename}"
    abs_file_path = os.path.abspath(str(file_path))
    abs_bbs_file_path = None

    try:
        # Save main file
        contents = await file.read()
        with open(file_path, "wb") as f:
            f.write(contents)

        # Save BBS file if provided
        bbs_file_path = None
        if bbs_file and bbs_file.filename:
            bbs_file_id = str(uuid.uuid4())
            bbs_file_path = UPLOAD_DIR / f"{bbs_file_id}_{bbs_file.filename}"
            abs_bbs_file_path = os.path.abspath(str(bbs_file_path))
            bbs_contents = await bbs_file.read()
            with open(bbs_file_path, "wb") as f:
                f.write(bbs_contents)

        # 🔍 DEBUG: Check if file exists
        if not os.path.exists(file_path):
            raise HTTPException(status_code=500, detail="File save failed")

        # 🚀 Run your Python parser with absolute paths
        cmd = ["python", "parser.py", abs_file_path]
        if abs_bbs_file_path:
            cmd.append(abs_bbs_file_path)
        
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            cwd=os.path.dirname(os.path.abspath(__file__)),
            env=os.environ.copy()  # Pass environment variables to subprocess
        )

        # Clean up both files (only after subprocess completes)
        try:
            os.remove(abs_file_path)
            print(f"🧹 Cleaned up file: {abs_file_path}")
        except Exception as cleanup_err:
            print(f"⚠️  Failed to cleanup main file: {cleanup_err}")
        
        if abs_bbs_file_path and os.path.exists(abs_bbs_file_path):
            try:
                os.remove(abs_bbs_file_path)
                print(f"🧹 Cleaned up BBS file: {abs_bbs_file_path}")
            except Exception as cleanup_err:
                print(f"⚠️  Failed to cleanup BBS file: {cleanup_err}")

        # Handle subprocess result
        if result.returncode != 0:
            print(f"❌ Parser failed with return code {result.returncode}")
            print(f"STDERR: {result.stderr}")
            print(f"STDOUT: {result.stdout}")
            raise HTTPException(
                status_code=500,
                detail=f"Parser script error: {result.stderr[:200]}"
            )

        # Try to parse JSON
        output = result.stdout.strip()
        print(f"📄 Parser output: {output}")

        try:
            parsed_data = json.loads(output)
            return parsed_data
        except json.JSONDecodeError as e:
            print(f"❌ Invalid JSON from parser: {e}")
            print(f"Raw output: >>>{output}<<<")
            raise HTTPException(
                status_code=500,
                detail=f"Parser returned invalid JSON: {str(e)}"
            )

    except Exception as e:
        # Make sure both files are cleaned up using absolute paths
        if os.path.exists(abs_file_path):
            try:
                os.remove(abs_file_path)
                print(f"🧹 Cleaned up broken file: {abs_file_path}")
            except:
                pass
        
        if abs_bbs_file_path and os.path.exists(abs_bbs_file_path):
            try:
                os.remove(abs_bbs_file_path)
                print(f"🧹 Cleaned up broken BBS file: {abs_bbs_file_path}")
            except:
                pass

        print(f"💥 Unexpected error: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Internal server error")


@app.get("/api/health")
async def health_check():
    """Health check endpoint for backend availability"""
    return {"status": "healthy"}


@app.post("/api/concrete/calculate", response_model=ConcreteCalculateResponseSchema)
async def calculate_concrete(request: ConcreteCalculateRequestSchema):
    """Calculate concrete quantities and costs"""
    try:
        results, totals = calculate_concrete_batch(
            [row.dict() for row in request.rows],
            [material.dict() for material in request.materials],
            request.settings,
            request.quote
        )
        
        return {
            "results": results,
            "totals": totals
        }
    except Exception as e:
        print(f"❌ Concrete calculation error: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Concrete calculation failed: {str(e)}"
        )


@app.post("/api/electrical/calculate", response_model=ElectricalCalculateResponseSchema)
async def calculate_electrical(request: ElectricalCalculateRequestSchema):
    """Calculate electrical system quantities and costs"""
    try:
        calculations, totals = calculate_electrical_batch(
            [system for system in request.electricalSystems],
            [material.dict() for material in request.materialPrices],
            request.wastagePercentage or 0.1,
        )
        
        return {
            "calculations": calculations,
            "totals": totals
        }
    except Exception as e:
        print(f"❌ Electrical calculation error: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Electrical calculation failed: {str(e)}"
        )


@app.post("/api/quote/calculate", response_model=CalculationResultSchema)
async def calculate_quote_endpoint(request: QuoteCalculateRequestSchema):
    """Calculate complete quote with all cost components"""
    try:
        print("Request")
        result = calculate_quote(request)
        return result
    except Exception as e:
        print(f"❌ Quote calculation error: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Quote calculation failed: {str(e)}"
        )


@app.post("/api/rebar/calculate", response_model=RebarCalculateResponseSchema)
async def calculate_rebar(request: RebarCalculateRequestSchema):
    """Calculate rebar quantities, weights, and costs for structural elements"""
    try:
        results, totals = calculate_rebar_batch(
            request.rows,
            request.settings,
            request.region,
            request.rebarPrices,
            request.bindingWirePrice,
            request.meshPrices,
        )
        
        return {
            "results": results,
            "totals": totals,
            "success": True,
            "message": "Rebar calculation completed successfully"
        }
    except Exception as e:
        print(f"❌ Rebar calculation error: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Rebar calculation failed: {str(e)}"
        )


@app.post("/api/roofing/calculate", response_model=RoofingCalculateResponseSchema)
async def calculate_roofing(request: RoofingCalculateRequestSchema):
    """Calculate roofing materials, quantities, and costs"""
    try:
        calculations, totals = calculate_roofing_batch(
            request.roofStructures,
            request.materialPrices,
        )
        
        return {
            "calculations": calculations,
            "totals": totals,
            "success": True,
            "message": "Roofing calculation completed successfully"
        }
    except Exception as e:
        print(f"❌ Roofing calculation error: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Roofing calculation failed: {str(e)}"
        )


@app.post("/api/painting/calculate", response_model=PaintingCalculateResponseSchema)
async def calculate_painting(request: PaintingCalculateRequestSchema):
    """Calculate painting materials, quantities, and costs"""
    try:
        material_prices = {}
        if request.materialPrices:
            material_prices = request.materialPrices
        
        specifications, totals = calculate_painting_batch(
            request.specifications,
            material_prices,
            request.wastagePercentage or 0.1,
        )
        
        return {
            "specifications": specifications,
            "totals": totals,
            "success": True,
            "message": "Painting calculation completed successfully"
        }
    except Exception as e:
        print(f"❌ Painting calculation error: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Painting calculation failed: {str(e)}"
        )


@app.post("/api/finishes/internal/calculate", response_model=InternalFinishesCalculateResponseSchema)
async def calculate_internal_finishes(request: InternalFinishesCalculateRequestSchema):
    """Calculate internal finishes materials, quantities, and costs"""
    try:
        finishes_data = [finish.model_dump() for finish in request.finishes]
        
        calculations, totals = calculate_internal_finishes_batch(
            finishes_data,
            request.materialPrices,
            request.quote,
        )
        
        return {
            "calculations": calculations,
            "totals": totals,
            "success": True,
            "message": "Internal finishes calculation completed successfully"
        }
    except Exception as e:
        print(f"❌ Internal finishes calculation error: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Internal finishes calculation failed: {str(e)}"
        )


@app.post("/api/finishes/external/calculate", response_model=ExternalFinishesCalculateResponseSchema)
async def calculate_external_finishes(request: ExternalFinishesCalculateRequestSchema):
    """Calculate external finishes materials, quantities, and costs"""
    try:
        finishes_data = [finish.model_dump() for finish in request.finishes]
        
        calculations, totals = calculate_external_finishes_batch(
            finishes_data,
            request.materialPrices,
            request.quote,
            request.externalWallArea,
            request.wallPointingEnabled,
        )
        
        return {
            "calculations": calculations,
            "totals": totals,
            "externalPlasterThickness": 25,
            "success": True,
            "message": "External finishes calculation completed successfully"
        }
    except Exception as e:
        print(f"❌ External finishes calculation error: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"External finishes calculation failed: {str(e)}"
        )


@app.post("/api/masonry/calculate", response_model=MasonryCalculateResponseSchema)
async def calculate_masonry_endpoint(request: MasonryCalculateRequestSchema):
    """Calculate masonry materials, quantities, and costs"""
    try:
        result = calculate_masonry_batch(
            wall_dimensions=request.model_dump()['wallDimensions'],
            wall_sections=request.model_dump().get('wallSections', []),
            wall_properties=request.model_dump()['wallProperties'],
            qs_settings=request.model_dump()['qsSettings'],
            material_base_prices=request.materialPrices,
            user_material_prices=request.userMaterialPrices,
            regional_multipliers=request.regionalMultipliers,
            user_region=request.userRegion,
        )
        
        if result['success']:
            return MasonryCalculateResponseSchema(
                results=result['results'],
                success=True,
                message=result['message']
            )
        else:
            raise HTTPException(
                status_code=500,
                detail=result['message']
            )
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Masonry calculation error: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Masonry calculation failed: {str(e)}"
        )